plugins { kotlin("jvm"); `java-library` }
kotlin { jvmToolchain(21) }
dependencies { api(project(":shared")); testImplementation(kotlin("test")) }
tasks.test { useJUnitPlatform() }
