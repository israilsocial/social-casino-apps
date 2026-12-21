import java.util.Properties

plugins {
    id("com.android.application")
    id("kotlin-android")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

val uploadKeyFile = rootProject.file("key.properties")
val uploadKey = if (uploadKeyFile.isFile) {
    Properties().apply { uploadKeyFile.inputStream().use { load(it) } }
} else {
    null
}

fun Properties.signingProperty(name: String): String =
    getProperty(name)?.takeIf { it.isNotBlank() }
        ?: error("Missing $name in android/key.properties")

android {
    namespace = "com.jewelglass.arcade"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = JavaVersion.VERSION_17.toString()
    }

    defaultConfig {
        applicationId = "com.jewelglass.arcade"
        minSdk = flutter.minSdkVersion
        targetSdk = 36
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    if (uploadKey != null && !project.hasProperty("unsignedPreflight")) {
        val uploadSigning = signingConfigs.create("playUpload") {
            // Gradle validates the upload keystore when building a signed release.
            storeFile = rootProject.file(uploadKey.signingProperty("storeFile"))
            storePassword = uploadKey.signingProperty("storePassword")
            keyAlias = uploadKey.signingProperty("keyAlias")
            keyPassword = uploadKey.signingProperty("keyPassword")
        }
        buildTypes.getByName("release").signingConfig = uploadSigning
    }
}

flutter {
    source = "../.."
}
