@echo off
rem Project guide and settings are alongside this launcher in the website checkout.
cd /d "%~dp0"
if exist "%~dp0..\..\public_html\projects\sca-flashcards\index.html" (
  start "" "%~dp0..\..\public_html\projects\sca-flashcards\index.html"
) else (
  start "" "%~dp0index.html"
)
