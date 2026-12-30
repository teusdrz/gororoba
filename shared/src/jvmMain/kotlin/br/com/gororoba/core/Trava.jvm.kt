package br.com.gororoba.core

internal actual fun <T> umPorVez(dono: Any, faz: () -> T): T = synchronized(dono) { faz() }
