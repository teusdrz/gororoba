plugins { kotlin("jvm"); kotlin("plugin.spring"); id("org.springframework.boot"); id("io.spring.dependency-management") }
kotlin { jvmToolchain(21); compilerOptions { freeCompilerArgs.add("-Xjsr305=strict") } }

dependencies {
    implementation(project(":server:core"))
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-websocket")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-jdbc")
    implementation("org.springframework.boot:spring-boot-starter-mail")
    implementation("tools.jackson.module:jackson-module-kotlin")
    runtimeOnly("org.postgresql:postgresql")
    runtimeOnly("io.micrometer:micrometer-registry-prometheus")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation(kotlin("test-junit5"))
    testRuntimeOnly("com.h2database:h2")
}
tasks.test { useJUnitPlatform() }
tasks.bootJar { archiveFileName = "gororoba-server.jar" }
