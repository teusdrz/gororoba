package br.com.gororoba.server.postgres

import br.com.gororoba.server.*
import br.com.gororoba.server.social.FriendService
import org.springframework.dao.DuplicateKeyException
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.transaction.support.TransactionTemplate
import java.sql.ResultSet
import java.sql.Timestamp

class PostgresAccounts(private val jdbc: JdbcTemplate) : AccountRepository {
    private fun account(rs: ResultSet) = Account(
        rs.getString("id"),
        rs.getString("username"),
        rs.getString("email"),
        rs.getString("password_hash"),
        rs.getString("friend_code"),
        AgeBand.valueOf(rs.getString("age_band")),
        rs.getString("guardian_email"),
        rs.getTimestamp("created_at").toInstant(),
        rs.getString("terms_version"),
        rs.getTimestamp("terms_at").toInstant(),
    )

    override fun create(a: Account): String? = try {
        jdbc.update(
            """INSERT INTO accounts
                (id, username, username_key, email, password_hash, friend_code, age_band,
                 guardian_email, created_at, terms_version, terms_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            a.id, a.username, a.username.lowercase(), a.email, a.passwordHash, a.friendCode,
            a.ageBand.name, a.guardianEmail, Timestamp.from(a.createdAt), a.termsVersion, Timestamp.from(a.termsAt),
        )
        null
    } catch (e: DuplicateKeyException) {
        when {
            exists("SELECT 1 FROM accounts WHERE username_key = ?", a.username.lowercase()) -> "username"
            exists("SELECT 1 FROM accounts WHERE email = ?", a.email) -> "email"
            exists("SELECT 1 FROM accounts WHERE friend_code = ?", a.friendCode) -> "code"
            else -> throw e
        }
    }

    private fun exists(sql: String, value: String) = jdbc.query(sql, { rs, _ -> rs.getInt(1) }, value).isNotEmpty()
    override fun byId(id: String) = jdbc.query("SELECT * FROM accounts WHERE id = ?", { rs, _ -> account(rs) }, id).firstOrNull()
    override fun byLogin(usernameOrEmail: String): Account? {
        val field = if ('@' in usernameOrEmail) "email" else "username_key"
        return jdbc.query("SELECT * FROM accounts WHERE $field = ?", { rs, _ -> account(rs) }, usernameOrEmail.lowercase()).firstOrNull()
    }
    override fun byFriendCode(code: String) = jdbc.query("SELECT * FROM accounts WHERE friend_code = ?", { rs, _ -> account(rs) }, code).firstOrNull()
    override fun updatePassword(id: String, hash: String) {
        jdbc.update("UPDATE accounts SET password_hash = ? WHERE id = ?", hash, id)
    }
    override fun delete(id: String) {
        jdbc.update("DELETE FROM accounts WHERE id = ?", id)
    }
}

class PostgresKeys(private val jdbc: JdbcTemplate) : RefreshKeyRepository {
    override fun save(k: RefreshKey) {
        jdbc.update(
            """MERGE INTO refresh_keys AS target
                USING (VALUES (?, ?, ?, CAST(? AS TIMESTAMP WITH TIME ZONE), ?)) AS source (hash, player_id, family, expires_at, used)
                ON target.hash = source.hash
                WHEN MATCHED THEN UPDATE SET player_id = source.player_id, family = source.family,
                    expires_at = source.expires_at, used = source.used
                WHEN NOT MATCHED THEN INSERT (hash, player_id, family, expires_at, used)
                    VALUES (source.hash, source.player_id, source.family, source.expires_at, source.used)""",
            k.hash, k.playerId, k.family, Timestamp.from(k.expiresAt), k.used,
        )
    }

    override fun find(hash: String) = jdbc.query(
        "SELECT * FROM refresh_keys WHERE hash = ?",
        { rs, _ -> RefreshKey(rs.getString("hash"), rs.getString("player_id"), rs.getString("family"), rs.getTimestamp("expires_at").toInstant(), rs.getBoolean("used")) },
        hash,
    ).firstOrNull()

    override fun use(hash: String) = jdbc.update("UPDATE refresh_keys SET used = TRUE WHERE hash = ? AND used = FALSE", hash) == 1
    override fun revokeFamily(family: String) {
        jdbc.update("DELETE FROM refresh_keys WHERE family = ?", family)
    }
    override fun revokeAll(playerId: String) {
        jdbc.update("DELETE FROM refresh_keys WHERE player_id = ?", playerId)
    }
}

class PostgresProgress(private val jdbc: JdbcTemplate, private val transactions: TransactionTemplate) : ProgressRepository {
    @Volatile private var cached: Pair<Long, List<Rank>> = 0L to emptyList()

    override fun load(playerId: String): ProgressData {
        val nums = HashMap<String, Long>()
        val texts = HashMap<String, String>()
        jdbc.query("SELECT stat_key, value_num, value_text FROM player_stats WHERE player_id = ?", { rs, _ ->
            val key = rs.getString("stat_key")
            rs.getObject("value_num")?.let { nums[key] = (it as Number).toLong() }
            rs.getString("value_text")?.let { texts[key] = it }
        }, playerId)
        return ProgressData(nums, texts)
    }

    override fun save(change: ProgressChange) {
        transactions.executeWithoutResult {
            change.nums.forEach { (key, value) -> saveStat(change.playerId, key, value, null) }
            change.texts.forEach { (key, value) -> saveStat(change.playerId, key, null, value) }
            change.ledger.filterValues { it != 0L }.forEach { (reason, amount) ->
                jdbc.update(
                    "INSERT INTO ledger_entries (player_id, reason, amount, happened_at) VALUES (?, ?, ?, ?)",
                    change.playerId, reason, amount, Timestamp.from(change.at),
                )
            }
        }
    }

    private fun saveStat(playerId: String, key: String, number: Long?, text: String?) {
        jdbc.update(
            """MERGE INTO player_stats AS target
                USING (VALUES (?, ?, ?, ?)) AS source (player_id, stat_key, value_num, value_text)
                ON target.player_id = source.player_id AND target.stat_key = source.stat_key
                WHEN MATCHED THEN UPDATE SET value_num = source.value_num, value_text = source.value_text
                WHEN NOT MATCHED THEN INSERT (player_id, stat_key, value_num, value_text)
                    VALUES (source.player_id, source.stat_key, source.value_num, source.value_text)""",
            playerId, key, number, text,
        )
    }

    override fun ledger(playerId: String, limit: Int) = jdbc.query(
        "SELECT reason, amount, happened_at FROM ledger_entries WHERE player_id = ? ORDER BY happened_at DESC, id DESC LIMIT ?",
        { rs, _ -> LedgerEntry(rs.getString("reason"), rs.getLong("amount"), rs.getTimestamp("happened_at").toInstant()) },
        playerId, limit.coerceAtLeast(0),
    )

    override fun top(limit: Int): List<Rank> {
        if (System.currentTimeMillis() - cached.first > 60_000) {
            val candidates = jdbc.query(
                """SELECT a.id, a.username, s.value_num AS level
                    FROM player_stats s JOIN accounts a ON a.id = s.player_id
                    WHERE s.stat_key = 'level' AND s.value_num IS NOT NULL
                    ORDER BY s.value_num DESC LIMIT 100""",
            ) { rs, _ -> Triple(rs.getString("id"), rs.getString("username"), rs.getLong("level")) }
            val best = candidates.map { (id, username, level) ->
                val stats = load(id)
                Rank(id, username, level, FriendService.lookOf(stats.texts), (stats.nums["stat:zumbis"] ?: 0) + (stats.nums["stat:monstros"] ?: 0))
            }.sortedWith(compareByDescending<Rank> { it.level }.thenByDescending { it.kills })
            cached = System.currentTimeMillis() to best
        }
        return cached.second.take(limit.coerceAtLeast(0))
    }
}

class PostgresPurchases(private val jdbc: JdbcTemplate) : PurchaseRepository {
    private fun row(rs: ResultSet) = Purchase(
        rs.getString("id"), rs.getString("player_id"), rs.getString("shop_item_id"), rs.getInt("centavos"),
        PurchaseStatus.valueOf(rs.getString("status")), rs.getObject("mp_payment_id")?.let { (it as Number).toLong() },
        rs.getString("mp_status"), rs.getString("pix_qr"), rs.getString("pix_code"),
        rs.getTimestamp("created_at").toInstant(), rs.getTimestamp("paid_at")?.toInstant(), rs.getBoolean("credited"),
    )
    override fun save(p: Purchase) {
        jdbc.update(
            """INSERT INTO purchases (id, player_id, shop_item_id, centavos, status, mp_payment_id, mp_status, pix_qr, pix_code, created_at, paid_at, credited)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            p.id, p.playerId, p.shopItemId, p.centavos, p.status.name, p.mpPaymentId, p.mpStatus, p.pixQr, p.pixCode, Timestamp.from(p.createdAt), p.paidAt?.let { Timestamp.from(it) }, p.credited,
        )
    }
    override fun byId(id: String) = jdbc.query("SELECT * FROM purchases WHERE id = ?", { rs, _ -> row(rs) }, id).firstOrNull()
    override fun byMpPayment(mpId: Long) = jdbc.query("SELECT * FROM purchases WHERE mp_payment_id = ?", { rs, _ -> row(rs) }, mpId).firstOrNull()
    override fun updateStatus(id: String, status: PurchaseStatus, mpStatus: String?, paidAt: java.time.Instant?) {
        jdbc.update("UPDATE purchases SET status = ?, mp_status = ?, paid_at = ? WHERE id = ?", status.name, mpStatus, paidAt?.let { Timestamp.from(it) }, id)
    }
    override fun markCredited(id: String) {
        jdbc.update("UPDATE purchases SET credited = TRUE, status = ? WHERE id = ?", PurchaseStatus.CREDITED.name, id)
    }
    override fun pendingByPlayer(playerId: String) = jdbc.query(
        "SELECT * FROM purchases WHERE player_id = ? AND status = 'PENDING' ORDER BY created_at DESC LIMIT 10",
        { rs, _ -> row(rs) }, playerId,
    )
}

class PostgresFriends(private val jdbc: JdbcTemplate) : FriendRepository {
    override fun get(from: String, to: String) = jdbc.query(
        "SELECT state FROM friend_ties WHERE from_player = ? AND to_player = ?",
        { rs, _ -> Tie.valueOf(rs.getString("state")) },
        from, to,
    ).firstOrNull()

    override fun put(from: String, to: String, tie: Tie) {
        jdbc.update(
            """MERGE INTO friend_ties AS target
                USING (VALUES (?, ?, ?)) AS source (from_player, to_player, state)
                ON target.from_player = source.from_player AND target.to_player = source.to_player
                WHEN MATCHED THEN UPDATE SET state = source.state
                WHEN NOT MATCHED THEN INSERT (from_player, to_player, state)
                    VALUES (source.from_player, source.to_player, source.state)""",
            from, to, tie.name,
        )
    }

    override fun remove(from: String, to: String) {
        jdbc.update("DELETE FROM friend_ties WHERE from_player = ? AND to_player = ?", from, to)
    }

    override fun from(id: String) = jdbc.query(
        "SELECT to_player, state FROM friend_ties WHERE from_player = ?",
        { rs, _ -> rs.getString("to_player") to Tie.valueOf(rs.getString("state")) },
        id,
    ).toMap()

    override fun to(id: String) = jdbc.query(
        "SELECT from_player, state FROM friend_ties WHERE to_player = ?",
        { rs, _ -> rs.getString("from_player") to Tie.valueOf(rs.getString("state")) },
        id,
    ).toMap()
}
