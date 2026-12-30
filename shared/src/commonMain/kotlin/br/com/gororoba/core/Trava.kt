package br.com.gororoba.core

/** Um de cada vez. No servidor várias salas dividem o mesmo mapa; no aparelho só existe uma e não há o que esperar. */
internal expect fun <T> umPorVez(dono: Any, faz: () -> T): T
