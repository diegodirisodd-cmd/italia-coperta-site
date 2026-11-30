@echo off
REM ==========================================================================
REM  Hero 3D Di Riso Teloni - render fotorealistico (desktop + telefono)
REM  Doppio clic. Fa tutto: prepara la scena dal modello in modello\,
REM  mostra le prove, renderizza 300 fotogrammi con la scheda video,
REM  crea AVIF + WebP pronti per il sito e (se vuoi) li copia nel sito.
REM ==========================================================================
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
title Hero 3D Di Riso Teloni

REM ---- 1. Blender (5.x consigliato) ---------------------------------------
set "BLENDER="
if defined BLENDER_EXE if exist "%BLENDER_EXE%" set "BLENDER=%BLENDER_EXE%"
if not defined BLENDER for /d %%D in ("%ProgramFiles%\Blender Foundation\Blender*") do if exist "%%D\blender.exe" set "BLENDER=%%D\blender.exe"
if not defined BLENDER if exist "%ProgramFiles(x86)%\Steam\steamapps\common\Blender\blender.exe" set "BLENDER=%ProgramFiles(x86)%\Steam\steamapps\common\Blender\blender.exe"
if not defined BLENDER for /f "delims=" %%B in ('where blender 2^>nul') do if not defined BLENDER set "BLENDER=%%B"
if not defined BLENDER (
  echo.
  echo  Blender non trovato. Installalo da https://www.blender.org/download/ ^(versione 5^) e rilancia.
  echo  Se e' installato in una cartella diversa: set BLENDER_EXE=C:\percorso\blender.exe
  pause & exit /b 1
)
"%BLENDER%" -b --factory-startup --python-expr "import bpy,sys; sys.exit(0 if bpy.app.version>=(4,4,0) else 3)" >nul 2>&1
if errorlevel 1 (
  echo  Blender troppo vecchio: serve la versione 4.4 o successiva ^(consigliata la 5^).
  pause & exit /b 1
)
echo  Blender: %BLENDER%

REM ---- 2. Modello -------------------------------------------------------------
set "TROVATO="
for %%E in (glb gltf fbx obj blend) do if exist "modello\*.%%E" set "TROVATO=1"
if not defined TROVATO (
  echo.
  echo  Manca il modello del camion: copia il file ^(.glb .gltf .fbx .obj o .blend^) nella cartella
  echo    %~dp0modello
  echo  e rilancia. Leggi modello\LEGGIMI.txt.
  pause & exit /b 1
)

set "B=-b --factory-startup --python-exit-code 1 -P pipeline.py --"

REM ---- 3. Preparazione + prove (5-10 minuti) ---------------------------------
echo.
echo  [1/4] Preparo la scena: scarico l'HDRI, importo il modello, costruisco telo e camera, faccio le prove...
"%BLENDER%" %B% --fase preparazione
if errorlevel 1 goto errore
start "" "uscita\prova\provini_desktop.jpg"
start "" "uscita\prova\provini_mobile.jpg"
start "" "uscita\ispezione"
echo.
echo  Controlla le immagini che si sono aperte:
echo   - provini_desktop / provini_mobile: 8 momenti della sequenza a bassa qualita'
echo   - cartella ispezione: colori per tipo di pezzo ^(MAGENTA = materiale non riconosciuto^)
echo     e ruoli.txt con l'elenco dei pezzi e dei marchi nascosti.
echo  Se qualcosa non va, chiudi questa finestra, correggi impostazioni.json e rilancia.
echo.
choice /c SN /m " Le prove vanno bene? Avvio il render completo (30-60 minuti)"
if errorlevel 2 exit /b 0

REM ---- 4. Render completo (riprendibile: se lo interrompi, rilancia e riparte da dove era) --
echo.
echo  [2/4] Render desktop e telefono. Puoi lasciare il PC acceso e andare a fare altro.
"%BLENDER%" %B% --fase render
if errorlevel 1 goto errore

REM ---- 5. Codifica AVIF + WebP -------------------------------------------------
echo.
echo  [3/4] Creo i file per il sito ^(AVIF + WebP, poster, manifest^)...
"%BLENDER%" %B% --fase codifica
if errorlevel 1 goto errore
start "" "uscita\anteprima.html"

REM ---- 6. Copia nel sito ---------------------------------------------------------
echo.
echo  [4/4] Si e' aperta l'anteprima: scorri la pagina per vedere la sequenza.
set "SITO=%~dp0..\..\..\public\sequenze\hero"
if exist "%SITO%\manifest.json" (
  choice /c SN /m " Copio i file nel sito (public\sequenze\hero)"
  if not errorlevel 2 (
    robocopy "uscita\sito" "%SITO%" /E /NFL /NDL /NJH /NJS >nul
    if errorlevel 8 goto errore
    echo  Copiati. Ora fai commit e push sul branch claude/hero-3d-premium ^(MAI su main^), oppure scrivi a Claude "fatto".
  )
) else (
  echo  I file pronti sono in %~dp0uscita\sito : mandali a Claude ^(zip^) o copiali in public\sequenze\hero.
)
echo.
echo  Fatto!
pause
exit /b 0

:errore
echo.
echo  Qualcosa e' andato storto: leggi il messaggio qui sopra. Rilanciando si riparte dal punto in cui era.
echo  Se non si risolve, manda a Claude uno screenshot di questa finestra.
pause
exit /b 1
