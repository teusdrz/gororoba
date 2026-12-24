plugins { kotlin("jvm"); kotlin("plugin.spring"); id("org.springframework.boot"); id("io.spring.dependency-management") }
kotlin { jvmToolchain(21); compilerOptions { freeCompilerArgs.add("-Xjsr305=strict") } }

// O cliente Artemis de dentro do Datomic fala Netty 4.1; o Spring Boot puxaria a 4.2.
extra["netty.version"] = "4.1.128.Final"

dependencies {
    implementation(project(":server:core"))
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-websocket")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-kafka")
    implementation("org.springframework.boot:spring-boot-starter-mail")
    implementation("tools.jackson.module:jackson-module-kotlin")
    implementation("com.datomic:peer:1.0.7745") { exclude("org.slf4j", "slf4j-nop") }
    runtimeOnly("org.postgresql:postgresql")
    runtimeOnly("io.micrometer:micrometer-registry-prometheus")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation(kotlin("test-junit5"))
}
tasks.test { useJUnitPlatform() }
tasks.bootJar { archiveFileName = "gororoba-server.jar" }
