import {
  BETA_CHANNEL_AVAILABLE,
  resolveActiveUpdateChannel,
  translate,
  UPDATE_ENDPOINTS,
} from './locales';

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

assert(translate('pl', 'nav.usb').includes('USB'), 'pl nav.usb');
assert(translate('en', 'nav.usb').includes('USB'), 'en nav.usb');
assert(translate('en', 'nav.simulator') === 'Hardware Simulator', 'en simulator');
assert(translate('en', 'flash.buildFlash') === 'Build + Flash', 'en flash');
assert(translate('en', 'usb.detect').includes('Detect'), 'en usb');
assert(translate('pl', 'usb.detectingTitle').toLowerCase().includes('wykrywanie'), 'pl usb detecting');
assert(translate('en', 'usb.detectingTitle').toLowerCase().includes('detect'), 'en usb detecting');
assert(translate('pl', 'usb.log.scanning').toLowerCase().includes('wykrywanie'), 'pl usb log scanning');
assert(translate('en', 'ota.title').includes('OTA'), 'en ota');
assert(translate('pl', 'ota.upload').includes('OTA'), 'pl ota');
assert(translate('en', 'auto.title').toLowerCase().includes('automation'), 'en auto');
assert(translate('en', 'editor.palette').toLowerCase().includes('palette'), 'en editor');
assert(translate('en', 'sim.on') === 'ON', 'en sim');
assert(translate('en', 'editor.widget.pet').toLowerCase().includes('pet'), 'en widget pet');
assert(translate('en', 'ota.discover').toLowerCase().includes('mdns'), 'en ota discover');
assert(translate('pl', 'ota.discover').toLowerCase().includes('mdns'), 'pl ota discover');
assert(translate('en', 'settings.mdnsName').toLowerCase().includes('mdns'), 'en mdns settings');
assert(translate('en', 'auto.ruleCreator').toLowerCase().includes('rule'), 'en rule creator');
assert(translate('en', 'auto.triggerType.pir_motion').toLowerCase().includes('pir'), 'en trigger pir');
assert(translate('pl', 'auto.actionType.set_brightness').toLowerCase().includes('jasność'), 'pl action brightness');
assert(translate('en', 'auto.dsl.ruleHeader').toLowerCase().includes('rule'), 'en dsl rule header');
assert(translate('en', 'auto.cpp.banner').toLowerCase().includes('timeline'), 'en cpp banner');
assert(translate('pl', 'auto.generator.duration.3').includes('180'), 'pl generator duration');
assert(translate('en', 'auto.personality.curious').toLowerCase().includes('curious'), 'en personality');
assert(translate('en', 'pet.step.happy.name').toLowerCase().includes('smile'), 'en pet step');
assert(translate('pl', 'integ.city.dortmund').toLowerCase().includes('dortmund'), 'pl city');
assert(translate('en', 'integ.pythonUnixHint').toLowerCase().includes('python'), 'en python unix hint');
assert(translate('pl', 'integ.pythonUnixHint').toLowerCase().includes('python'), 'pl python unix hint');
assert(translate('en', 'integ.pythonUnixHint').includes('pip install psutil requests'), 'en standalone pip');
assert(translate('pl', 'integ.pythonUnixHint').includes('pip install psutil requests'), 'pl standalone pip');
assert(!translate('en', 'integ.pythonUnixHint').includes('requirements.txt'), 'en no requirements.txt');
assert(translate('en', 'integ.windowsExeHint').toLowerCase().includes('exe'), 'en windows exe hint');
assert(translate('pl', 'integ.firewallHintUnix').toLowerCase().includes('linux'), 'pl unix firewall');
assert(translate('en', 'pinout.title').toLowerCase().includes('pin'), 'en pinout');
assert(translate('en', 'ota.cancel').toLowerCase().includes('cancel'), 'en ota cancel');
assert(translate('en', 'desktop.diagnosticsExport').toLowerCase().includes('zip'), 'en diag zip');
assert(translate('pl', 'desktop.boardSync').toLowerCase().includes('profil'), 'pl board sync');
assert(translate('en', 'desktop.telemetry').toLowerCase().includes('telemetry'), 'en telemetry');
assert(translate('en', 'pinout.modal.title').toLowerCase().includes('pin'), 'en pinout modal');
assert(translate('pl', 'usb.catalogTitle').toLowerCase().includes('płyt'), 'pl usb catalog');
assert(translate('en', 'usb.board.esp32_devkit_v1.name').includes('DevKit'), 'en board name');
assert(translate('en', 'nav.marketplace').toLowerCase().includes('marketplace'), 'en marketplace nav');
assert(translate('pl', 'market.sandboxHint').toLowerCase().includes('sandbox'), 'pl market sandbox');
assert(translate('pl', 'market.title').toLowerCase().includes('marketplace'), 'pl market title');
assert(translate('pl', 'action.update').toLowerCase().includes('aktual'), 'pl action update');
assert(translate('pl', 'flash.build').toLowerCase().includes('kompil'), 'pl flash build');
assert(translate('en', 'desktop.toolsTitle').toLowerCase().includes('tool'), 'en tools title');
assert(translate('pl', 'flash.preferredTool').toLowerCase().includes('narzęd'), 'pl preferred tool');
assert(translate('en', 'code.openWokwi').toLowerCase().includes('wokwi'), 'en wokwi');
assert(translate('pl', 'code.openArduinoIde').toLowerCase().includes('arduino'), 'pl open arduino');
assert(translate('en', 'desktop.idesTitle').toLowerCase().includes('ide'), 'en host ides title');
assert(translate('pl', 'desktop.idesSafety').toLowerCase().includes('winget'), 'pl ides safety');
assert(translate('en', 'desktop.ides.vscodePio').toLowerCase().includes('platformio'), 'en vscode pio');
assert(translate('pl', 'desktop.ides.sloeber').toLowerCase().includes('sloeber'), 'pl sloeber');
assert(translate('en', 'desktop.ides.b4r').toLowerCase().includes('b4r'), 'en b4r');
assert(translate('pl', 'desktop.ides.winget').toLowerCase().includes('winget'), 'pl winget install');
assert(translate('en', 'market.defaultWidgetPack').toLowerCase().includes('widget'), 'en default widget pack');
assert(translate('pl', 'market.defaultRulePack').toLowerCase().includes('reguł'), 'pl default rule pack');
assert(translate('pl', 'import.parseError').toLowerCase().includes('parsow'), 'pl import parse');
assert(translate('en', 'import.rejected').toLowerCase().includes('rejected'), 'en import rejected');
assert(translate('pl', 'export.share').toLowerCase().includes('udostęp'), 'pl export share');
assert(translate('en', 'export.fullConfirm').toLowerCase().includes('password'), 'en export full confirm');
assert(translate('en', 'market.importJson').toLowerCase().includes('import'), 'en market import');
assert(translate('en', 'market.signed').toLowerCase().includes('sign'), 'en market signed');
assert(translate('pl', 'market.addOption').toLowerCase().includes('opcj'), 'pl market add option');
assert(translate('en', 'market.filterGithub').toLowerCase().includes('github'), 'en market github filter');
assert(translate('pl', 'market.addBoards').toLowerCase().includes('profil'), 'pl market add boards');
assert(translate('en', 'market.openRepo').toLowerCase().includes('github'), 'en market open repo');
assert(translate('pl', 'flash.err.needPortBin').toLowerCase().includes('com'), 'pl flash need port');
assert(translate('en', 'flash.err.noTrustedPlan').toLowerCase().includes('metadata'), 'en no trusted plan');
assert(translate('pl', 'flash.autoFlashBlocked').toLowerCase().includes('ota'), 'pl auto flash blocked');
assert(translate('en', 'flash.planSummary').toLowerCase().includes('plan'), 'en plan summary');
assert(translate('en', 'usb.identify.s3.f0').toLowerCase().includes('usb'), 'en identify s3');
assert(translate('pl', 'usb.identify.s3.model').toLowerCase().includes('s3'), 'pl identify s3 model');
assert(translate('en', 'usb.identify.s3.arch').toLowerCase().includes('xtensa'), 'en identify s3 arch');
assert(translate('pl', 'usb.identify.generic.model').includes('{vid}'), 'pl generic model placeholders');
assert(translate('en', 'usb.identify.cp210x.boot').toLowerCase().includes('esp32'), 'en cp210x boot');
assert(translate('pl', 'usb.identify.s3.boot').toLowerCase().includes('gotowy'), 'pl identify s3 boot');
assert(translate('en', 'usb.identify.s3.boot').toLowerCase().includes('ready'), 'en identify s3 boot');
assert(translate('pl', 'usb.mock.info').includes('{model}'), 'pl mock info placeholders');
assert(translate('en', 'usb.mock.unknown').toLowerCase().includes('unknown'), 'en mock unknown');
assert(translate('pl', 'usb.log.applied').toLowerCase().includes('konfigur'), 'pl usb applied log');
assert(translate('en', 'ota.methodEspota').toLowerCase().includes('espota'), 'en ota method espota');
assert(translate('pl', 'flash.log.startBuild').includes('build'), 'pl flash start build');
assert(translate('en', 'a11y.mainNav').toLowerCase().includes('nav'), 'en a11y main nav');
assert(translate('pl', 'nav.sidebar.open').toLowerCase().includes('rozwiń'), 'pl sidebar open');
assert(translate('en', 'nav.sidebar.close').toLowerCase().includes('collapse'), 'en sidebar close');
assert(translate('en', 'a11y.toggleNavSidebar').toLowerCase().includes('sidebar'), 'en a11y toggle sidebar');
assert(translate('pl', 'nav.sidebar.title').toLowerCase().includes('menu'), 'pl sidebar title');
assert(translate('pl', 'ino.modalTitle').toLowerCase().includes('arduino'), 'pl ino modal');
assert(translate('en', 'a11y.skipToContent').toLowerCase().includes('skip'), 'en skip to content');
assert(translate('pl', 'ino.modalRedownload').toLowerCase().includes('pobierz'), 'pl ino redownload');
assert(translate('en', 'openFile.firmware').toLowerCase().includes('firmware'), 'en open firmware');
assert(translate('en', 'usb.spec.psramExtra').includes('{psram}'), 'en psram extra');
assert(translate('pl', 'code.wiring.title').toLowerCase().includes('schemat'), 'pl code wiring');
assert(translate('en', 'code.guide.step1.title').toLowerCase().includes('libraries'), 'en code guide');
assert(translate('pl', 'settings.usb.sectionTitle').toLowerCase().includes('usb'), 'pl settings usb');
assert(translate('en', 'settings.bluetooth.mode.ble').toLowerCase().includes('ble'), 'en settings ble');
assert(translate('pl', 'sim.emulatorTitle').toLowerCase().includes('oled'), 'pl sim title');
assert(translate('en', 'gpio.title').toLowerCase().includes('gpio'), 'en gpio title');
assert(translate('pl', 'auto.saveRule').toLowerCase().includes('zapisz'), 'pl auto save rule');
assert(translate('en', 'auto.tpl.blurb.pir').toLowerCase().includes('pir'), 'en auto tpl blurb');
assert(translate('en', 'pinout.fn.hall').toLowerCase().includes('a3144'), 'en pinout hall');
assert(translate('pl', 'pinout.opt.hall').toLowerCase().includes('a3144'), 'pl pinout hall opt');
assert(translate('en', 'usb.pinout.title').toLowerCase().includes('pinout'), 'en usb pinout');
assert(translate('pl', 'usb.pinout.hint').toLowerCase().includes('a3144'), 'pl usb pinout hint');
assert(translate('en', 'auto.triggerType.hall_magnetic').toLowerCase().includes('hall'), 'en hall trigger');
assert(translate('en', 'pinout.wiring.hall').includes('{pin}'), 'en hall wiring placeholder');
assert(translate('pl', 'code.wiring.module.hall').toLowerCase().includes('a3144'), 'pl hall wiring module');
assert(translate('en', 'code.wiring.module.tft').toLowerCase().includes('tft'), 'en tft wiring module');
assert(translate('pl', 'pinout.opt.dht').toLowerCase().includes('dht'), 'pl dht opt');
assert(translate('en', 'pinout.opt.ultraEcho').toLowerCase().includes('echo'), 'en ultra echo');
assert(translate('pl', 'sim.distance').toLowerCase().includes('hc-sr04'), 'pl sim distance');
assert(translate('en', 'auto.triggerType.ultrasonic_below').toLowerCase().includes('hc-sr04'), 'en ultra trigger');
assert(translate('en', 'auto.actionType.toggle_relay').toLowerCase().includes('relay'), 'en relay action');
assert(translate('pl', 'pinout.opt.bme280').toLowerCase().includes('bme'), 'pl bme280');
assert(translate('en', 'sim.disconnected').toLowerCase().includes('disconnect'), 'en sim disconnected');
assert(translate('pl', 'auto.eventTypeLabel').toLowerCase().includes('zdarzenia'), 'pl auto event type');
assert(translate('en', 'gpio.legend.adc').toLowerCase().includes('adc'), 'en gpio adc legend');
assert(UPDATE_ENDPOINTS.stable[0].includes('latest.json'), 'stable endpoint');
assert(
  UPDATE_ENDPOINTS.beta.every(u => !u.includes('/releases/latest/')),
  'beta must not point at stable releases/latest',
);
assert(
  UPDATE_ENDPOINTS.beta[0].includes('beta-channel'),
  'beta uses dedicated beta-channel tag',
);
assert(typeof resolveActiveUpdateChannel === 'function', 'resolveActiveUpdateChannel export');
assert(resolveActiveUpdateChannel('beta') === 'stable' || BETA_CHANNEL_AVAILABLE, 'beta gated');
assert(translate('pl', 'update.manualDownload').toLowerCase().includes('github'), 'pl manual');
assert(translate('en', 'update.manualDebHint').toLowerCase().includes('deb'), 'en deb hint');
assert(translate('pl', 'update.channel.betaSoon').toLowerCase().includes('beta'), 'pl beta soon');

console.log('locales.test.ts: OK');
