@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.
@echo off
setlocal EnableExtensions EnableDelayedExpansion

set "MVN_BASEDIR=%~dp0"
if "%MVN_BASEDIR:~-1%"=="\" set "MVN_BASEDIR=%MVN_BASEDIR:~0,-1%"

if not defined JAVA_HOME (
  for /f "delims=" %%I in ('where java.exe 2^>nul') do (
    set "JAVA_EXE_PATH=%%~dpI"
    if "!JAVA_EXE_PATH:~-5!"=="\bin\" (
      set "JAVA_HOME=!JAVA_EXE_PATH:~0,-5!"
    )
    goto :java_found
  )
)

if not defined JAVA_HOME (
  for %%R in ("C:\Program Files\Eclipse Adoptium" "C:\Program Files\Java" "C:\Program Files\Microsoft" "C:\Program Files\Amazon Corretto" "C:\Program Files\Zulu") do (
    if exist "%%~R" (
      for /d %%D in ("%%~R\jdk*") do (
        if exist "%%~D\bin\java.exe" (
          set "JAVA_HOME=%%~D"
          goto :java_found
        )
      )
    )
  )
)
:java_found

if not defined JAVA_HOME (
  echo Error: JAVA_HOME is not set and java.exe was not found on PATH. 1>&2
  exit /b 1
)

if not exist "%JAVA_HOME%\bin\java.exe" (
  echo Error: JAVA_HOME is set to an invalid directory: "%JAVA_HOME%" 1>&2
  exit /b 1
)

set "PATH=%JAVA_HOME%\bin;%PATH%"

set "WRAPPER_PROPS=%MVN_BASEDIR%\.mvn\wrapper\maven-wrapper.properties"
if not exist "%WRAPPER_PROPS%" (
  echo Error: Missing "%WRAPPER_PROPS%" 1>&2
  exit /b 1
)

for /f "usebackq tokens=1,* delims==" %%A in ("%WRAPPER_PROPS%") do (
  if "%%A"=="distributionUrl" set "DISTRIBUTION_URL=%%B"
)

if not defined DISTRIBUTION_URL (
  echo Error: distributionUrl is not configured in "%WRAPPER_PROPS%" 1>&2
  exit /b 1
)

set "MAVEN_VERSION=3.9.9"
set "MVNW_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%"
set "MVN_BIN=%MVNW_HOME%\apache-maven-%MAVEN_VERSION%\bin\mvn.cmd"

if not exist "%MVN_BIN%" (
  echo Downloading Apache Maven %MAVEN_VERSION% via Maven Wrapper...
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ErrorActionPreference = 'Stop';" ^
    "$destDir = '%MVNW_HOME%';" ^
    "$zipPath = Join-Path $destDir 'apache-maven-%MAVEN_VERSION%-bin.zip';" ^
    "New-Item -ItemType Directory -Force -Path $destDir | Out-Null;" ^
    "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12;" ^
    "Invoke-WebRequest -Uri '%DISTRIBUTION_URL%' -OutFile $zipPath;" ^
    "Expand-Archive -Path $zipPath -DestinationPath $destDir -Force;" ^
    "Remove-Item -Path $zipPath -Force"
  if errorlevel 1 (
    echo Error: Failed to download or extract Apache Maven from %DISTRIBUTION_URL% 1>&2
    exit /b 1
  )
)

call "%MVN_BIN%" %*
exit /b %ERRORLEVEL%
