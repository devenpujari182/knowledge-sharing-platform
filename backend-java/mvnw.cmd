@REM ----------------------------------------------------------------------------
@REM Maven wrapper script for Windows
@REM Usage: .\mvnw.cmd <maven-goals>
@REM Example: .\mvnw.cmd spring-boot:run
@REM ----------------------------------------------------------------------------
@echo off
setlocal

@SET MAVEN_PROJECTBASEDIR=%~dp0

@IF NOT "%MAVEN_OPTS%"=="" goto endDetectMavenOpts
set MAVEN_OPTS=

:endDetectMavenOpts

@SET WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"
@SET WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain

@SET DOWNLOAD_URL="https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar"

@FOR /F "usebackq tokens=1,2 delims==" %%A IN ("%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties") DO (
    @IF "%%A"=="wrapperUrl" SET DOWNLOAD_URL=%%B
)

@IF EXIST %WRAPPER_JAR% (
    @SET init_target=%WRAPPER_JAR%
) ELSE (
    @SET init_target=%WRAPPER_JAR%
    @echo Downloading Maven wrapper...
    @powershell -Command "(New-Object System.Net.WebClient).DownloadFile('%DOWNLOAD_URL%', '%WRAPPER_JAR%')"
)

@IF NOT EXIST %WRAPPER_JAR% (
    @echo ERROR: Maven wrapper JAR not found.
    @exit /B 1
)

java %MAVEN_OPTS% -cp %WRAPPER_JAR% %WRAPPER_LAUNCHER% %MAVEN_PROJECTBASEDIR% %*
