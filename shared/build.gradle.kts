plugins { kotlin("multiplatform") }

kotlin {
    jvmToolchain(21)
    jvm()
    js {
        outputModuleName = "gororoba-core"
        browser { testTask { enabled = false } }
        useEsModules()
        generateTypeScriptDefinitions()
        binaries.library()
    }
    sourceSets { commonTest.dependencies { implementation(kotlin("test")) } }
}

/** Leva o núcleo compilado para dentro do app. Rode depois de mudar qualquer regra do jogo. */
tasks.register<Copy>("levarParaOApp") {
    dependsOn("jsBrowserProductionLibraryDistribution")
    from(layout.buildDirectory.dir("dist/js/productionLibrary")) { include("*.mjs", "*.d.mts") }
    into(rootProject.layout.projectDirectory.dir("app/src/core"))
}
