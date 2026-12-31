@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (set "runner=python") else (set "runner=py")
%runner% -c "import http.server,webbrowser; s=http.server.ThreadingHTTPServer(('127.0.0.1',8000),http.server.SimpleHTTPRequestHandler); url='http://127.0.0.1:'+str(s.server_port)+'/'; print(url); webbrowser.open(url); s.serve_forever()"
pause
