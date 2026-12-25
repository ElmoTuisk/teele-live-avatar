@echo off
chcp 65001 >nul
cd /d "%~dp0"
where deno >nul 2>nul || (echo Teele server vajab programmi Deno. & pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:8770"
echo Teele leht: http://localhost:8770
echo Hoia see aken lahti. Akna sulgemisel leht seiskub ja ElevenLabsi voti kustub malust.
deno run --allow-net=127.0.0.1,api.elevenlabs.io --allow-read=. server.js
pause
