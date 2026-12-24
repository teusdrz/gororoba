plugins { kotlin("jvm"); application }
kotlin { jvmToolchain(21) }
dependencies { implementation(project(":server:core")) }
application { mainClass = "br.com.gororoba.dev.DevServerKt" }
