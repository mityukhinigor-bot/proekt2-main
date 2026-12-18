@echo off
setlocal
chcp 65001 >nul
title Отель «Маяк»
pushd "%~dp0" || goto :error

if not exist "package.json" (
    echo Поместите этот файл в папку отеля рядом с package.json.
    goto :error
)
where.exe node.exe >nul 2>&1 || goto :missing
where.exe npm.cmd >nul 2>&1 || goto :missing

if not exist "node_modules\.bin\vite.cmd" (
    echo Установка зависимостей. Для этого нужен интернет.
    call npm.cmd ci
    if errorlevel 1 goto :error
)

echo Запускаем сайт отеля «Маяк». Браузер откроется автоматически.
echo Если вкладка не открылась, перейдите по адресу Local ниже.
echo Для остановки сайта закройте это окно.
echo.
call npm.cmd run dev -- --open
if errorlevel 1 goto :error
popd
exit /b 0

:missing
echo Установите Node.js с npm и снова откройте этот файл.

:error
echo Запуск сайта не удался.
pause
exit /b 1
