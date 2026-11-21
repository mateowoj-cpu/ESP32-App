# Desktop polish — tray, autostart, i18n, kanały

Wprowadzone w **Fazie 6**; nadal aktualne w linii **0.2.13**.  
Ustawienia: **Ustawienia → Desktop**. Indeks: [README.md](./README.md).

## Tray

W shellu Tauri ikona w zasobniku systemowym:

- **Pokaż Studio**
- **Start / Stop agenta PC**
- **Wyjdź**

Opcja **Zamykaj do zasobnika** (Ustawienia → Desktop): zamknięcie okna ukrywa aplikację zamiast kończyć proces.

## Autostart

| Opcja | Mechanizm |
|-------|-----------|
| Uruchamiaj Studio z Windows | `tauri-plugin-autostart` (HKCU Run / LaunchAgent) |
| Autostart agenta PC | skrót `.bat` w folderze Startup użytkownika |

Wymaga zainstalowanego / zbudowanego `esp32-pc-agent.exe` (albo `.py` w PATH przy dewie).

## Język UI

PL / EN — chrome nawigacji, update banner, panel Desktop. Preferencja w `localStorage` (`esp32_locale`).

## Brak migających okien CMD (0.2.13+)

Na Windows przełączenie na **Wykryj ESP32 (USB)** lub **Ustawienia** uruchamia w tle detekcję toolchainu (`where`, `py -m esptool`, PlatformIO, …). Te procesy mają podsystem konsoli — bez flagi Windows pokazywałby krótkie okna CMD.

Od **0.2.13** shell stosuje `CREATE_NO_WINDOW` (`src-tauri/src/process_util.rs` → `hide_console`) dla:

- probe’ów `where` / wersji narzędzi (USB Flash Helper + Desktop Settings),
- build / flash / OTA / `taskkill` / agent PC.

Otwieranie zewnętrznych URL na Windows idzie przez `ShellExecuteW` (bez `cmd /C start`). Na Linuxie błąd startu `xdg-open` jest propagowany do UI. Produkcyjny CSP WebView ogranicza fonty, katalogi, integracje pogodowe i opt-in telemetrię HTTPS — zob. `src-tauri/tauri.conf.json` → `app.security.csp`. Niestandardowe endpointy pogodowe po **HTTP** (np. `http://homeassistant.local:8123/...`) omijają CSP przez ograniczony native GET (`fetch_url_text` / curl: timeout, max 256 KiB, bez credentiali w URL).

Świadomie widoczne zostają tylko prawdziwe GUI (Explorer, Arduino IDE, przeglądarka). Logi build/flash nadal płyną do UI przez eventy `build-log` / `flash-log` / `ota-log` — nie przez okno terminala.

Szczegóły: [esp32-tooling-integrations.md](./esp32-tooling-integrations.md), [windows-build-flash.md](./windows-build-flash.md), [architecture.md](./architecture.md).

## Kanały aktualizacji

| Kanał | Endpoint |
|-------|----------|
| Stable | `releases/latest/download/latest.json` |
| Beta (gated) | `releases/download/beta-channel/latest.json` — **nie** `releases/latest` |

Stabilny manifest jest już w pipeline wydania. Wybór **Beta** w UI pojawia się dopiero po publikacji i teście osobnego manifestu prerelease na tagu `beta-channel`. Zapisana preferencja `esp32_update_channel=beta` jest odczytywana i wraca, gdy kanał zostanie odblokowany (`BETA_CHANNEL_AVAILABLE`).

Pakiety **DEB** oraz instalacje bez updatera mają w UI przycisk ręcznego pobrania z GitHub Releases (auto-update Tauri ich nie obejmuje).

## Release

Postępuj według [wspólnego workflow](./desktop-unix.md). W podpisanym wydaniu zweryfikuj `latest.json` i upgrade ze starszego NSIS i MSI. Przy publikacji automatycznej uruchom [Winget Draft](./windows-winget.md) z właściwym tagiem.

Metadane MSI muszą zachować ASCII / WiX `en-US`. [Instalator Windows](./windows-installer.md).
