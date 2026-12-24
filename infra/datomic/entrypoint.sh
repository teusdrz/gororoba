#!/bin/sh
set -eu
cat > /tmp/transactor.properties <<CONF
protocol=sql
host=0.0.0.0
alt-host=${ALT_HOST:-datomic}
port=4334
sql-url=jdbc:postgresql://${PG_HOST:-postgres}:5432/${PG_DB:-datomic}
sql-user=${PG_USER:-datomic}
sql-password=${PG_PASSWORD}
sql-driver-class=org.postgresql.Driver
memory-index-threshold=32m
memory-index-max=256m
object-cache-max=128m
CONF
exec bin/transactor -Xms1g -Xmx1g /tmp/transactor.properties
