rootProject.name = "gororoba"
pluginManagement { repositories { gradlePluginPortal(); mavenCentral() } }
dependencyResolutionManagement { repositories { mavenCentral() } }
include("shared", "server:core", "server:dev", "server:app")
