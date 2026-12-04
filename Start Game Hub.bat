@echo off
rem Starts the Youth Game Hub server so phones can join Trivia.
rem Keep this window open during the game. Close it (or press Ctrl+C) to stop.
cd /d "%~dp0"
rem Open the hub in the browser a moment after the server starts.
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8080/'"
node server.js
pause
