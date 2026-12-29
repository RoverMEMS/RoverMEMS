'use strict';

const NUS_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const NUS_TX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const NUS_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

const CMD = {
  INIT_A: 0xCA, INIT_B: 0x75, HEARTBEAT: 0xF4, ID_REQUEST: 0xD0,
  REQ_80: 0x80, REQ_7D: 0x7D, CLEAR_FAULTS: 0xCC,
};
const FRAME80_SIZE = 28;
const FRAME7D_SIZE = 32;
const MIN_FRAME_80 = 14;
const MIN_FRAME_7D = 2;
const MAX_FRAME_SIZE = 64;
const GIVE_UP_7D_AFTER = 2;
const APP_VERSION = '0.9.5';
const ECHO_TIMEOUT_MS = 1500;
const FRAME_TIMEOUT_MS = 3000;
const GATT_CONNECT_TIMEOUT_MS = 8000;
const CONNECT_ATTEMPTS = 3;
const CONNECT_RETRY_DELAY_MS = 1000;
const AUTO_RECONNECT_WINDOW_MS = 60000;
const AUTO_RECONNECT_INTERVAL_MS = 1500;
const POLL_FAILS_BEFORE_RECONNECT = 3;
const FRAME7D_EVERY = 2;
const TEMP_OFFSET_C = 55;
const STFT_CENTER = 100;
const FUEL_TRIM_CENTER = 128;
const MAX_HISTORY_SIZE = 150;
const LOG_HEADER = '#time,engineSpeed,waterTemp,intakeAirTemp,throttleVoltage,'
  + 'manifoldPressure,idleBypassPos,mainVoltage,idleswitch,closedloop,lambdaVoltage_mV,'
  + 'ambientTemp,fuelTemp,throttleAngle,airFuelRatio,parkNeutralSwitch,'
  + 'coolantTempSensorFault,intakeAirTempSensorFault,fuelPumpCircuitFault,throttlePotCircuitFault,'
  + 'idleSpeedDeviation,idleError,idleBasePos,ignitionAdvance,coilTime,'
  + 'lambdaFrequency,lambdaDutyCycle,lambdaStatus,longTermFuelTrim,shortTermFuelTrim,'
  + 'purgeDutyCycle,dtc2,dtc3,dtc4,idleHot,idleSpeedOffset,dtc0,dtc1,'
  + 'crankshaftPos,ignitionAdvanceOffset,gpsSpeed,stepperLimit,iacPositionFb,gearSignal';
const MAX_LOG_FILES = 50;
const LOG_AUTO_STOP_AFTER_MS = 30000;
const LOG_FLUSH_INTERVAL_MS = 3000;
const NIGHT_START_HOUR = 18;
const NIGHT_END_HOUR = 6;

const I18N = {
  ja: {
    appTitle: 'ローバーミニ MEMS診断',
    langToggle: 'EN',
    lead: 'Bluetoothアダプター（ATOM Lite）またはUSBケーブル経由で、ローバーミニのエンジンのコンピューター（ECU）のデータを表示します。',
    tabConnect: '接続',
    connectBt: 'Bluetoothで接続',
    connectUsb: 'USBケーブルで接続',
    chooseOther: '別のアダプターを選ぶ',
    reconnect: 'もう一度つなぐ',
    startDemo: 'デモモードで開始',
    openLogs: '保存したログを見る',
    version: 'バージョン {0}（ベータ）',
    demoNote: 'デモモード: 実車やケーブルが無くても、サンプルデータでアプリの画面をお試しいただけます。',
    noBluetooth: 'このPCではBluetoothが使えません。デモモード、USBケーブル接続、保存したログはこのままお試しいただけます。',
    connectFailed: '接続に失敗しました。配線・電源・ECUの状態を確認してもう一度お試しください。',
    connectionLost: '接続が切れました。キーがONになっているか確認して、もう一度つないでください。',
    btError: 'Bluetoothのエラー: {0}',
    usbError: 'USBのエラー: {0}',
    pickBtTitle: '接続するアダプターを選んでください',
    pickUsbTitle: '接続するUSBケーブルを選んでください',
    pickSearching: '探しています…',
    pickNoUsb: 'USBケーブルが見つかりません。PCにつないで、ケーブルのドライバーが入っているか確認してください。',
    modeSimple: 'シンプル',
    modeDetail: '詳細',
    modeCharts: 'グラフ',
    modeAnalog: 'アナログ',
    logList: 'ログ一覧',
    clearFaults: 'エラークリア',
    clearOk: 'エラーコードをクリアしました',
    clearNg: 'クリアに失敗しました',
    recording: '記録中: {0}',
    waiting: 'データ待機中…',
    disconnect: '切断',
    exitDemo: '終了',
    statusDisconnected: '未接続',
    statusConnecting: '接続中…',
    statusConnected: '● 接続済み・{0}',
    idSuffix: 'ECUの番号(ID): {0}',
    statusReconnecting: '再接続中…',
    statusDemo: 'デモモード',
    faultBannerNg: 'センサーエラー・詳細を確認',
    faultBannerOk: 'センサーエラーなし',
    faultSection: 'センサーエラー診断',
    faultError: 'エラーあり',
    faultNormal: '正常',
    enabled: '有効',
    disabled: '無効',
    chartsNotEnough: 'グラフに表示するデータがまだ足りません',
    selectGauge: '表示するメーターを選択',
    cancel: 'キャンセル',
    close: '閉じる',
    back: '戻る',
    refresh: '更新',
    share: '共有',
    delete: '削除',
    viewChart: 'グラフで見る',
    actuatorTitle: '部品テスト',
    actuatorDesc: '各部品・センサーを手動でテストできます。ONにすると正常ならリレーの動作音がします。',
    canTest: 'テスト可能',
    cannotTest: 'エンジン停止時のみ',
    runTest: 'テスト実行',
    actDone: '{0}: 実行しました',
    actFailed: '{0}: 実行に失敗しました',
    fanNote: '電動ファンはECU制御ではありません',
    logsTitle: '記録済みログ',
    logsNote: 'このアプリの中に保存されたログです。最大50件まで、古い順に自動で削除されます。',
    logsEmpty: 'まだログがありません',
    recordingTag: '記録中',
    deleteConfirm: '{0} を削除しますか？',
    loading: '読み込み中…',
    noChartData: 'グラフに表示できるデータがありません',
    diagTitle: '診断用の記録',
    diagRaw: '送受信を全部記録する',
    copyLog: '記録をコピー',
    clearLog: '記録を消す',
    copied: 'コピーしました',
    selected: '選択しました（コピーしてください）',
    rate: '更新: 毎秒 {0} 回',
    style: 'スタイル',
    styleFace: '文字盤',
    faceCream: 'クリーム',
    faceBlack: 'ブラック',
    styleNeedle: 'タコメーターの針',
    needleSmooth: 'なめらか',
    needleChrono: 'クロノメトリック',
    demoRev: '空ぶかし(デモ)',
    fullscreen: '全画面（F11 / Escで戻る）',
    styleTip: 'スタイル（文字盤・針）',
  },
  en: {
    appTitle: 'Rover Mini MEMS Diagnostics',
    langToggle: 'JA',
    lead: 'Shows data from the engine computer (ECU) of a Rover Mini through the Bluetooth adapter (ATOM Lite) or a USB cable.',
    tabConnect: 'Connect',
    connectBt: 'Connect via Bluetooth',
    connectUsb: 'Connect via USB cable',
    chooseOther: 'Choose another adapter',
    reconnect: 'Reconnect',
    startDemo: 'Start Demo Mode',
    openLogs: 'View Saved Logs',
    version: 'Version {0} (beta)',
    demoNote: 'Demo Mode: Try the app\'s screens with sample data, even without a real car or cable.',
    noBluetooth: 'Bluetooth isn\'t available on this PC. Demo Mode, USB cable connection and saved logs still work.',
    connectFailed: 'Connection failed. Please check the wiring, power, and ECU, then try again.',
    connectionLost: 'Connection lost. Check that the ignition key is ON, then connect again.',
    btError: 'Bluetooth error: {0}',
    usbError: 'USB error: {0}',
    pickBtTitle: 'Choose the adapter to connect',
    pickUsbTitle: 'Choose the USB cable to connect',
    pickSearching: 'Searching…',
    pickNoUsb: 'No USB cable found. Plug it into the PC and check that the cable\'s driver is installed.',
    modeSimple: 'Simple',
    modeDetail: 'Detailed',
    modeCharts: 'Charts',
    modeAnalog: 'Analog',
    logList: 'Log List',
    clearFaults: 'Clear Errors',
    clearOk: 'Fault codes cleared',
    clearNg: 'Clear failed',
    recording: 'Recording: {0}',
    waiting: 'Waiting for data…',
    disconnect: 'Disconnect',
    exitDemo: 'Exit',
    statusDisconnected: 'Disconnected',
    statusConnecting: 'Connecting…',
    statusConnected: '● Connected · {0}',
    idSuffix: 'ECU ID: {0}',
    statusReconnecting: 'Reconnecting…',
    statusDemo: 'Demo Mode',
    faultBannerNg: 'Sensor error - see Detailed',
    faultBannerOk: 'No sensor errors',
    faultSection: 'Sensor Error Diagnostics',
    faultError: 'Error',
    faultNormal: 'Normal',
    enabled: 'Enabled',
    disabled: 'Disabled',
    chartsNotEnough: 'Not enough data yet to show a chart',
    selectGauge: 'Select gauge to display',
    cancel: 'Cancel',
    close: 'Close',
    back: 'Back',
    refresh: 'Refresh',
    share: 'Share',
    delete: 'Delete',
    viewChart: 'View Chart',
    actuatorTitle: 'Component Test',
    actuatorDesc: 'Manually test individual components and sensors. Turning one ON should click the relay if it\'s working.',
    canTest: 'Tests available',
    cannotTest: 'Engine must be stopped',
    runTest: 'Run Test',
    actDone: '{0}: Done',
    actFailed: '{0}: Failed',
    fanNote: 'Electric fans aren\'t controlled by the ECU',
    logsTitle: 'Saved Logs',
    logsNote: 'Logs saved inside this app. Up to 50 are kept; the oldest are deleted automatically.',
    logsEmpty: 'No logs yet',
    recordingTag: 'Recording',
    deleteConfirm: 'Delete {0}?',
    loading: 'Loading…',
    noChartData: 'No data available to chart',
    diagTitle: 'Diagnostic log',
    diagRaw: 'Record every byte sent and received',
    copyLog: 'Copy log',
    clearLog: 'Clear log',
    copied: 'Copied',
    selected: 'Selected (please copy it)',
    rate: 'Updates: {0} per second',
    style: 'Style',
    styleFace: 'Dial',
    faceCream: 'Cream',
    faceBlack: 'Black',
    styleNeedle: 'Tachometer needle',
    needleSmooth: 'Smooth',
    needleChrono: 'Chronometric',
    demoRev: 'Rev (demo)',
    fullscreen: 'Full screen (F11 / Esc to exit)',
    styleTip: 'Style (dial, needle)',
  },
};
let lang = store('lang') === 'en' ? 'en' : 'ja';
function t(key, ...args) {
  let s = I18N[lang][key] ?? I18N.ja[key] ?? key;
  args.forEach((a, i) => { s = s.replace(`{${i}}`, a); });
  return s;
}
function tx(pair) { return pair[lang] ?? pair.ja; }

const METRICS = {
  rpm: {
    label: { ja: 'RPM', en: 'RPM' }, fmt: (d) => `${d.rpm}`,
    desc: { ja: 'エンジンの回転数(1分間あたりの回転数)です。', en: 'Engine speed, in revolutions per minute.' },
    range: { ja: '目安: アイドリング中は750〜1000rpm程度', en: 'Typical: around 750-1000 rpm at idle' },
  },
  map: {
    label: { ja: 'MAP(kPa)', en: 'MAP(kPa)' }, fmt: (d) => `${d.map}`,
    desc: {
      ja: '吸気マニホールド内の圧力です。数値が低いほど負圧(スロットルが閉じている)、大気圧(約100kPa)に近いほどアクセル全開に近い状態です。',
      en: 'Pressure inside the intake manifold. Lower means more vacuum (throttle closed); closer to atmospheric (about 100kPa) means closer to wide-open throttle.',
    },
    range: { ja: '目安: アイドリング中は25〜45kPa、全開付近で90kPa以上', en: 'Typical: 25-45kPa at idle, 90kPa+ near wide-open throttle' },
  },
  tps: {
    label: { ja: 'TPS(V)', en: 'TPS(V)' }, fmt: (d) => d.tpsV.toFixed(2),
    desc: { ja: 'スロットルポジションセンサー(アクセル開度)の電圧です。', en: 'Throttle position sensor voltage (accelerator opening).' },
    range: { ja: '目安: アクセルを離した状態で0.3〜0.7V、全開でおよそ4.0V以上', en: 'Typical: 0.3-0.7V with foot off the pedal, about 4.0V+ at wide open' },
  },
  coolant: {
    label: { ja: '水温(C)', en: 'Coolant(C)' }, fmt: (d) => `${d.coolant}`,
    desc: { ja: 'エンジン冷却水の温度です。', en: 'Engine coolant temperature.' },
    range: {
      ja: '目安: 暖機完了後は80〜105°C。それを大きく超える場合はオーバーヒートの兆候です。',
      en: 'Typical: 80-105°C once warmed up. Well above that is a sign of overheating.',
    },
  },
  intake: {
    label: { ja: '吸気温(C)', en: 'Intake(C)' }, fmt: (d) => `${d.intake}`,
    desc: {
      ja: 'エンジンに吸い込む空気の温度です。外気温+エンジン熱の影響を受けます。',
      en: 'Temperature of the air drawn into the engine. Affected by outside air temperature plus engine heat.',
    },
    range: { ja: '目安: 外気温〜外気温+30°C程度', en: 'Typical: roughly outside air temp up to outside air temp + 30°C' },
  },
  battery: {
    label: { ja: 'Bat(V)', en: 'Bat(V)' }, fmt: (d) => d.battery.toFixed(2),
    desc: {
      ja: 'バッテリー電圧です。エンジン停止中と始動中で目安が変わります。',
      en: 'Battery voltage. The typical range differs between engine off and running.',
    },
    range: {
      ja: '目安: エンジン停止中12.0〜12.8V、始動中(充電中)13.5〜14.8V',
      en: 'Typical: 12.0-12.8V engine off, 13.5-14.8V running (charging)',
    },
  },
  ignition: {
    label: { ja: '点火進角', en: 'Ign. Advance' }, fmt: (d) => d.ignition.toFixed(1),
    desc: {
      ja: '点火タイミング(上死点より何度手前で点火するか)です。回転数や負荷で変動します。',
      en: 'Ignition timing (how many degrees before top dead center it fires). Varies with rpm and load.',
    },
    range: { ja: '目安: アイドリング中は5〜15°程度', en: 'Typical: roughly 5-15° at idle' },
  },
  lambda: {
    label: { ja: 'Lambda(mV)', en: 'Lambda(mV)' }, fmt: (d) => (d.lambdaMv == null ? '--' : `${d.lambdaMv}`),
    desc: {
      ja: 'O2(酸素)センサーの電圧です。クローズドループ制御中は0〜1000mVの間で細かく上下に振れるのが正常です。',
      en: 'O2 (oxygen) sensor voltage. Fine, continuous swings between 0-1000mV are normal while in closed-loop control.',
    },
    range: { ja: '目安: 平均でおよそ450mV付近を振れながら変動', en: 'Typical: swinging around an average of roughly 450mV' },
  },
  fuelTrim: {
    label: { ja: '燃料トリム(%)', en: 'Fuel Trim(%)' }, fmt: (d) => (d.ltft == null ? '--' : signed(d.ltft)),
    desc: {
      ja: 'ECUが基本の燃料噴射量をどれだけ補正しているかです。0%が「補正なし」の基準値で、プラスは燃料を足している(薄い)、マイナスは燃料を減らしている(濃い)方向です。',
      en: 'How much the ECU is correcting the base fuel injection amount. 0% is the "no correction" baseline — positive means adding fuel (lean), negative means removing fuel (rich).',
    },
    range: {
      ja: '目安: ±10%以内。±25%を超える場合は燃料系統やO2センサーの点検をおすすめします。',
      en: 'Typical: within ±10%. Above ±25% suggests checking the fuel system or O2 sensor.',
    },
  },
};

const DIALS = {
  rpm: {
    min: 0, max: 8000, value: (d) => d.rpm, text: (d) => `${d.rpm} rpm`,
    scale: [[0, -0.0367], [1000, 0.1000], [2000, 0.2408], [3000, 0.3692], [4000, 0.5008],
      [5000, 0.6336], [6000, 0.7649], [7000, 0.8940], [8000, 1.0325]],
    box: { top: 0.629, h: 0.076, w: 0.29 },
  },
  coolant: {
    min: 40, max: 120, value: (d) => d.coolant, text: (d) => `${d.coolant} °C`,
    scale: [[40, 0], [120, 1]],
    box: { top: 0.648, h: 0.095, w: 0.27 },
  },
  battery: {
    min: 8, max: 16, value: (d) => d.battery, text: (d) => `${d.battery.toFixed(1)} V`,
    scale: [[8, 0.0478], [10, 0.2637], [11, 0.3700], [11.5, 0.4341], [12, 0.4998], [12.5, 0.5606],
      [13, 0.6275], [13.5, 0.6890], [14, 0.7538], [14.5, 0.8136], [15, 0.8735], [16, 0.9605]],
    box: { top: 0.629, h: 0.076, w: 0.21 },
  },
  map: {
    min: 0, max: 100, value: (d) => d.map, text: (d) => `${d.map} kPa`,
    scale: [[0, -0.0031], [40, 0.3829], [50, 0.4978], [60, 0.6146], [70, 0.7285],
      [80, 0.8503], [90, 0.9633], [100, 1.0680]],
    box: { top: 0.629, h: 0.076, w: 0.21 },
  },
};
const DIAL_ORDER = ['rpm', 'coolant', 'battery', 'map'];
function faceSrc(key) { return `img/${key}${faceSkin === 'black' ? '_black' : ''}.webp`; }
function needleSrc() { return faceSkin === 'black' ? 'img/needle_black.webp' : 'img/needle.webp'; }
const DIAL_START_DEG = 150;
const DIAL_SWEEP_DEG = 240;
const SWIPE_THRESHOLD_PX = 56;

const HELP = {
  rpm: { ja: 'エンジンの1分間あたりの回転数です。アイドリング中はECUが一定の回転を保つように調整しています。', en: 'Engine revolutions per minute. At idle the ECU keeps it steady.' },
  coolant: { ja: '冷却水の温度です。ECUは冷えている間は燃料を多めにするなど、この値をもとに調整します。', en: 'Coolant temperature. The ECU uses it to decide things like adding extra fuel while cold.' },
  intake: { ja: 'エンジンが吸い込む空気の温度です。外気温にエンジンルームの熱が少し乗った値で、水温とは別のセンサーです。', en: 'Temperature of the air going into the engine: outside air plus a little engine-bay heat. A separate sensor from coolant.' },
  map: { ja: '吸気管の中の圧力です。アイドル中は低め、アクセルを踏むと上がります。この車のECUはこの値で燃料の量を決めるので、アイドル中にいつもより高いと空気漏れのサインです。', en: 'Pressure inside the intake manifold. Low at idle, higher as you press the throttle. This ECU calculates fuel from it, so a higher-than-usual idle reading suggests an air leak.' },
  throttleV: { ja: 'スロットルがどれくらい開いているかを伝えるセンサーの電圧です。踏み込むほど上がります。', en: 'Voltage from the sensor that reports how far the throttle is open. It rises as you press the pedal.' },
  throttleAngle: { ja: 'スロットル電圧を角度に直した値です。中身はスロットル電圧と同じセンサーです。', en: 'Throttle voltage converted to an angle. Same sensor as throttle voltage.' },
  idleDev: { ja: 'アイドル中の回転の細かいブレ(目標からのズレ)です。大きく動き続ける時は、点火・燃料・IACの反応の遅れなどが考えられます。', en: 'Small wobble of idle speed around its target. If it keeps moving a lot, think ignition, fuelling or a slow idle valve.' },
  lambda: { ja: '排気の酸素から、混合気が濃いか薄いかを伝えるO2センサーの電圧です。正常なら0〜1000mVくらいを何度も行き来します。張り付いて動かない時はセンサーか配線を疑います。', en: 'O2 sensor voltage, telling the ECU if the mixture is rich or lean. When healthy it swings between about 0 and 1000 mV. If it sticks at one value, suspect the sensor or its wiring.' },
  iac: { ja: 'アイドル回転を保つために空気の通り道を開け閉めする小さなモーターの位置です。数字が大きいほど開き気味です。', en: 'Position of the small motor that opens an air bypass to hold idle speed. Higher means more open.' },
  battery: { ja: 'エンジンがかかっている間は発電機が充電します。走行中も12V前後のまま上がらない時は、発電かアースの不良が考えられます。', en: 'With the engine running, the alternator charges the battery. If it stays near 12 V while running, suspect charging or a bad earth.' },
  lambdaStatus: { ja: 'ECUがO2センサーを「使える状態(有効)」と見ているかどうかです。', en: 'Whether the ECU treats the O2 sensor as usable (enabled).' },
  closedLoop: { ja: 'O2センサーを見ながら燃料をリアルタイムに微調整している状態です。暖まる前などは、決まった値で燃料を出す状態(オープンループ)になります。', en: 'The ECU is fine-tuning fuel in real time from the O2 sensor. Before warm-up it uses fixed values instead (open loop).' },
  idleBase: { ja: 'IACポジションの基準になる位置です。冷えている時は高め、暖まると低めになります。', en: 'Reference position for the IAC. Higher when cold, lower when warm.' },
  idleError: { ja: 'ECUのデータの20番目の値です。資料でも意味がはっきりせず、参考値です。', en: 'Byte 20 of the ECU data. Its meaning is not settled in the documentation; reference only.' },
  ignition: { ja: 'ピストンが一番上に来る少し手前で火花を飛ばす、その「手前の角度」です。回転数や負荷で変わります。', en: 'How many degrees before the piston reaches the top the spark fires. It changes with RPM and load.' },
  trimLong: { ja: 'ECUが燃料の基本量に足し引きしている量の、落ち着いた平均です。+は足している、-は減らしている。ずっと0付近なら調子が良い証拠です。', en: 'The settled average of how much fuel the ECU adds (+) or removes (-). Staying near 0 means things are well matched.' },
  trimShort: { ja: '燃料の足し引きの、今この瞬間の素早い調整量です。+は足している、-は減らしています。', en: 'The fast, moment-to-moment fuel correction. + adds fuel, - removes it.' },
  canister: { ja: 'キャニスターにたまった燃料の蒸気を吸気側へ戻すバルブの開き具合です。資料では「使われない」とされますが、実車では0〜80で動いていました。参考値です。', en: 'How far open the valve is that returns fuel vapour from the canister to the intake. Documented as unused, but it moved 0-80 on a real car. Reference only.' },
  idleSwitch: { ja: 'アクセルペダルに付いているスイッチです。ECUはこのスイッチで、アクセルが戻っている(アイドル)かを判断します。アクセルを踏むとON、足を離すとOFFになります(ECUが送ってくる値をそのまま表示しています)。', en: 'The switch on the accelerator pedal. The ECU uses it to know when the throttle is closed (idle). ON when you press the pedal, OFF when your foot is off (shown exactly as the ECU sends it).' },
  gearSignal: { ja: 'AT車で、ギアを入れるとONになる信号です(実車の2速で確認)。ONになると、ECUはアイドリングが下がらないよう空気を足します。MT車ではエアコンの信号の可能性があります。', en: 'On automatics, turns ON when a gear is selected (checked in 2nd on a real car). When it is ON, the ECU adds air so the idle does not drop. On manual cars it may be the A/C signal instead.' },
  parkNeutral: { ja: 'AT車で、シフトがPかNに入っているかを表すスイッチです(MemsFCRによる)。実車では走行中もONのままのことがあり、意味は確認中です。', en: 'On automatics, whether the shifter is in P or N (per MemsFCR). On a real car it sometimes stayed ON while driving, so this is still being checked.' },
  coil: { ja: '点火コイルに電気をためた時間です。長すぎる時は、コイルや配線の不具合のサインのことがあります。', en: 'How long the ignition coil was charged. Too long can point to a coil or wiring problem.' },
  faults: { ja: 'ECUが自分で「このセンサー・回路がおかしい」と見つけた時に赤くなります。センサーやコネクター、配線を確認してください。', en: 'Turns red when the ECU itself detects a problem with that sensor or circuit. Check the sensor, connector and wiring.' },
};

const FAULTS = [
  { key: 'coolant', icon: '🌡️', lamp: { ja: '水温', en: 'Coolant' }, label: { ja: '水温センサーエラー', en: 'Coolant Sensor Error' } },
  { key: 'intake', icon: '💨', lamp: { ja: '吸気', en: 'Intake' }, label: { ja: '吸気温度センサーエラー', en: 'Intake Temp Sensor Error' } },
  { key: 'fuelPump', icon: '⛽', lamp: { ja: '燃料', en: 'Fuel' }, label: { ja: '燃料ポンプ回路エラー', en: 'Fuel Pump Circuit Error' } },
  { key: 'throttle', icon: '⚡', lamp: { ja: 'スロットル', en: 'Throttle' }, label: { ja: 'スロットルポット回路エラー', en: 'Throttle Pot Circuit Error' } },
];

const LIVE_CHARTS = [
  { label: { ja: '回転数(rpm)', en: 'Engine Speed (rpm)' }, value: (d) => d.rpm },
  { label: { ja: '水温(°C)', en: 'Coolant (°C)' }, value: (d) => d.coolant },
  { label: { ja: '吸気温度(°C)', en: 'Intake Temp (°C)' }, value: (d) => d.intake },
  { label: { ja: 'MAP(kPa)', en: 'MAP (kPa)' }, value: (d) => d.map },
  { label: { ja: 'バッテリー電圧(V)', en: 'Battery Voltage (V)' }, value: (d) => d.battery },
  { label: { ja: '点火進角(°)', en: 'Ignition Advance (°)' }, value: (d) => d.ignition },
  { label: { ja: 'ラムダ電圧(mV)', en: 'Lambda Voltage (mV)' }, value: (d) => d.lambdaMv },
];
const LOG_COLUMNS = [
  ['engineSpeed', { ja: '回転数(rpm)', en: 'Engine Speed (rpm)' }],
  ['waterTemp', { ja: '水温(°C)', en: 'Coolant (°C)' }],
  ['intakeAirTemp', { ja: '吸気温度(°C)', en: 'Intake Temp (°C)' }],
  ['throttleVoltage', { ja: 'スロットル電圧(V)', en: 'Throttle Voltage (V)' }],
  ['manifoldPressure', { ja: 'MAP(kPa)', en: 'MAP (kPa)' }],
  ['idleBypassPos', { ja: 'IACポジション', en: 'IAC Position' }],
  ['mainVoltage', { ja: 'バッテリー電圧(V)', en: 'Battery Voltage (V)' }],
  ['lambdaVoltage_mV', { ja: 'ラムダ電圧(mV)', en: 'Lambda Voltage (mV)' }],
  ['throttleAngle', { ja: 'スロットル開度(°)', en: 'Throttle Angle (°)' }],
  ['ignitionAdvance', { ja: '点火進角(°)', en: 'Ignition Advance (°)' }],
  ['coilTime', { ja: 'コイル時間(ms)', en: 'Coil Time (ms)' }],
  ['longTermFuelTrim', { ja: '燃料トリム(長期)', en: 'Fuel Trim (Long)' }],
  ['shortTermFuelTrim', { ja: '燃料トリム(短期)', en: 'Fuel Trim (Short)' }],
  ['idleSpeedDeviation', { ja: 'アイドル回転偏差', en: 'Idle Speed Deviation' }],
  ['idleError', { ja: 'アイドルエラー', en: 'Idle Error' }],
  ['idleBasePos', { ja: 'アイドルベース位置', en: 'Idle Base Position' }],
];

const ACTUATORS = [
  { label: { ja: '燃料ポンプ', en: 'Fuel Pump' }, on: 0x11, off: 0x01 },
  { label: { ja: 'マニホールドヒーター', en: 'Manifold Heater' }, on: 0x12, off: 0x02 },
  { label: { ja: 'エアコン', en: 'A/C' }, on: 0x13, off: 0x03 },
  { label: { ja: 'パージバルブ', en: 'Purge Valve' }, on: 0x18, off: 0x08 },
  { label: { ja: 'ラムダヒーター', en: 'Lambda Heater' }, on: 0x19, off: 0x09 },
  { label: { ja: 'ファン1', en: 'Fan 1' }, on: 0x1D, off: 0x0D, unsupported: true },
  { label: { ja: 'ファン2', en: 'Fan 2' }, on: 0x1E, off: 0x0E, unsupported: true },
  { label: { ja: 'インジェクター', en: 'Injector' }, on: 0xF7 },
  { label: { ja: 'イグニッションコイル', en: 'Ignition Coil' }, on: 0xF8 },
];

function $(id) { return document.getElementById(id); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n, w = 2) => String(n).padStart(w, '0');
function signed(n) { return (n > 0 ? '+' : '') + n; }
function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}
function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) {  }
  return null;
}
function withTimeout(promise, ms, message) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), ms); }),
  ]).finally(() => clearTimeout(timer));
}

const t0 = performance.now();
const logLines = [];
let rawLogging = false;
function log(msg) {
  const line = `${((performance.now() - t0) / 1000).toFixed(3).padStart(8, ' ')}  ${msg}`;
  logLines.push(line);
  if (logLines.length > 3000) logLines.splice(0, 1000);
  const el = $('log');
  if ($('diag').open) {
    el.textContent += line + '\n';
    if (el.textContent.length > 80000) el.textContent = logLines.slice(-500).join('\n') + '\n';
    el.scrollTop = el.scrollHeight;
  }
}

let transportKind = 'ble';
let device = null;
let txChar = null;
let rxChar = null;
let rxBuf = [];
let waiter = null;

function pushRx(bytes) {
  for (const b of bytes) rxBuf.push(b);
  if (rawLogging) log(`← ${hex(bytes)}`);
  if (waiter && rxBuf.length >= waiter.n) {
    const w = waiter;
    waiter = null;
    clearTimeout(w.timer);
    w.resolve(rxBuf.splice(0, w.n));
  }
}
function onNotify(event) {
  const dv = event.target.value;
  pushRx(new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength));
}
function readExactly(n, timeoutMs) {
  return new Promise((resolve) => {
    if (rxBuf.length >= n) { resolve(rxBuf.splice(0, n)); return; }
    const timer = setTimeout(() => { waiter = null; resolve(null); }, timeoutMs);
    waiter = { n, resolve, timer };
  });
}
function abortRead() {
  if (waiter) {
    const w = waiter;
    waiter = null;
    clearTimeout(w.timer);
    w.resolve(null);
  }
}
function flushStale() {
  if (rxBuf.length) {
    log(`（読み捨て: ${hex(rxBuf)}）`);
    rxBuf = [];
  }
}
async function write(bytes) {
  const data = new Uint8Array(bytes);
  if (rawLogging) log(`→ ${hex(data)}`);
  if (transportKind === 'usb') {
    if (!serialWriter) throw new Error('USBが開いていません');
    await serialWriter.write(data);
    return;
  }
  if (txChar.writeValueWithoutResponse) await txChar.writeValueWithoutResponse(data);
  else await txChar.writeValue(data);
}
async function sendCommand(cmd) {
  flushStale();
  try {
    await write([cmd]);
  } catch (e) {
    log(`✗ ${hex([cmd])} 送信失敗: ${e.message}`);
    return false;
  }
  const echo = await readExactly(1, ECHO_TIMEOUT_MS);
  if (!echo) { log(`✗ ${hex([cmd])} のエコーが返らない`); return false; }
  if (echo[0] !== cmd) { log(`✗ ${hex([cmd])} のエコーが違う: ${hex(echo)}`); return false; }
  return true;
}
async function requestFrame(cmd, expectedSize, minSize) {
  if (!(await sendCommand(cmd))) return null;
  const first = await readExactly(1, FRAME_TIMEOUT_MS);
  if (!first) { log(`✗ ${hex([cmd])} の長さバイトが届かない`); return null; }
  const size = first[0];
  if (size < minSize || size > MAX_FRAME_SIZE) { log(`✗ ${hex([cmd])} のフレーム長がおかしい: ${size}`); return null; }
  const rest = size > 1 ? await readExactly(size - 1, FRAME_TIMEOUT_MS) : [];
  if (!rest) { log(`✗ ${hex([cmd])} のデータが届かない（長さ ${size}）`); return null; }
  if (size !== expectedSize) log(`△ ${hex([cmd])} のフレーム長 ${size} は通常の ${expectedSize} と違う`);
  const frame = first.concat(rest);
  while (frame.length < expectedSize) frame.push(0);
  return frame.slice(0, expectedSize);
}

async function openGatt() {
  const tStart = performance.now();
  let server;
  try {
    server = await withTimeout(device.gatt.connect(), GATT_CONNECT_TIMEOUT_MS, 'Bluetooth接続がタイムアウト');
  } catch (e) {
    try { device.gatt.disconnect(); } catch (e2) {  }
    throw e;
  }
  const service = await server.getPrimaryService(NUS_SERVICE);
  txChar = await service.getCharacteristic(NUS_TX);
  if (rxChar) rxChar.removeEventListener('characteristicvaluechanged', onNotify);
  rxChar = await service.getCharacteristic(NUS_RX);
  rxChar.addEventListener('characteristicvaluechanged', onNotify);
  await rxChar.startNotifications();
  rxBuf = [];
  log(`Bluetooth接続 ${Math.round(performance.now() - tStart)}ms`);
}

let serialPort = null;
let serialWriter = null;
let serialReader = null;
let serialOpen = false;
let serialClosing = null;

function hasTarget() { return transportKind === 'usb' ? !!serialPort : !!device; }
function linkConnected() {
  return transportKind === 'usb' ? serialOpen : !!(device && device.gatt.connected);
}

async function readSerialLoop(port, reader) {
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value && value.length) pushRx(value);
    }
  } catch (e) {
    log(`USB読み取りエラー: ${e.message}`);
  } finally {
    if (serialPort === port && serialReader === reader && serialOpen) {
      serialOpen = false;
      log('USBが切断されました');
      if (!userStopped) abortRead();
    }
  }
}

async function closeSerial() {
  const port = serialPort;
  const reader = serialReader;
  const writer = serialWriter;
  serialReader = null;
  serialWriter = null;
  serialOpen = false;
  if (!port) return;
  try { if (reader) await reader.cancel(); } catch (e) {  }
  try { if (reader) reader.releaseLock(); } catch (e) {  }
  try { if (writer) await writer.close(); } catch (e) {  }
  try { if (writer) writer.releaseLock(); } catch (e) {  }
  try { await port.close(); } catch (e) {  }
}

async function openSerial() {
  if (serialClosing) await serialClosing;
  const tStart = performance.now();
  let port = serialPort;
  const tryOpen = async () => {
    await port.open({ baudRate: 9600, dataBits: 8, stopBits: 1, parity: 'none', flowControl: 'none' });
  };
  try {
    await tryOpen();
  } catch (e) {
    const info = port.getInfo ? port.getInfo() : {};
    const same = (await navigator.serial.getPorts()).find((p) => {
      const i = p.getInfo();
      return i.usbVendorId === info.usbVendorId && i.usbProductId === info.usbProductId;
    });
    if (!same || same === port) throw e;
    port = same;
    serialPort = same;
    await tryOpen();
  }
  serialWriter = port.writable.getWriter();
  serialReader = port.readable.getReader();
  serialOpen = true;
  rxBuf = [];
  readSerialLoop(port, serialReader);
  log(`USB接続 ${Math.round(performance.now() - tStart)}ms`);
}

async function openLink() {
  if (transportKind === 'usb') await openSerial(); else await openGatt();
}

function closeLink() {
  if (transportKind === 'usb') {
    serialClosing = closeSerial().finally(() => { serialClosing = null; });
  } else {
    try { if (device && device.gatt.connected) device.gatt.disconnect(); } catch (e) {  }
  }
}

async function initLink() {
  got7dEver = false;
  fail7d = 0;
  skip7d = false;
  lastDtc0 = -1;
  lastDtc1 = -1;
  const prevRaw = rawLogging;
  rawLogging = true;
  const tStart = performance.now();
  try {
    if (!(await sendCommand(CMD.INIT_A))) return null;
    if (!(await sendCommand(CMD.INIT_B))) return null;
    if (!(await sendCommand(CMD.HEARTBEAT))) return null;
    if (!(await readExactly(1, 1000))) log('△ F4 の後の1バイトが来なかった（続行）');
    if (!(await sendCommand(CMD.ID_REQUEST))) return null;
    const id = await readExactly(4, FRAME_TIMEOUT_MS);
    if (!id) { log('✗ ECUの型番応答が来ない'); return null; }
    log(`✓ 初期化成功 ${Math.round(performance.now() - tStart)}ms　型番 ${hex(id)}`);
    return hex(id);
  } finally {
    rawLogging = prevRaw;
  }
}

function parseFrames(f80, f7d) {
  const d = {
    rpm: (f80[1] << 8) | f80[2],
    coolant: f80[3] - TEMP_OFFSET_C,
    ambient: f80[4] - TEMP_OFFSET_C,
    intake: f80[5] - TEMP_OFFSET_C,
    fuelTemp: f80[6] - TEMP_OFFSET_C,
    map: f80[7],
    battery: f80[8] / 10,
    tpsV: f80[9] * 0.02,
    parkNeutral: f80[12] !== 0,
    gearSignal: f80[11] !== 0,
    dtc0: f80[13],
    dtc1: f80[14],
    faults: {
      coolant: (f80[13] & 0x01) !== 0,
      intake: (f80[13] & 0x02) !== 0,
      fuelPump: (f80[14] & 0x02) !== 0,
      throttle: (f80[14] & 0x80) !== 0,
    },
    idleSwitch: f80[10] !== 0,
    iac: f80[18],
    idleHot: f80[16],
    advanceOffset: f80[21],
    crankshaftPos: f80[25],
    idleDeviation: (f80[19] << 8) | f80[20],
    ignition: f80[22] * 0.5 - 24,
    coilMs: ((f80[23] << 8) | f80[24]) * 0.002,
    throttleAngle: null, afr: null, lambdaMv: null, lambdaFreq: null, lambdaDuty: null,
    lambdaStatus: null, closedLoop: null, ltft: null, stft: null, canister: null,
    idleBase: null, idleError: null, dtc2: null, dtc3: null, dtc4: null, idleSpeedOffset: null,
    stepperLimit: null, iacFb: null,
  };
  if (f7d) {
    Object.assign(d, {
      throttleAngle: f7d[2] * 0.6,
      afr: f7d[4] / 10,
      lambdaMv: f7d[6] * 5,
      lambdaFreq: f7d[7],
      lambdaDuty: f7d[8],
      lambdaStatus: f7d[9] !== 0,
      closedLoop: f7d[10] !== 0,
      ltft: f7d[11] - FUEL_TRIM_CENTER,
      stft: f7d[12] - STFT_CENTER,
      canister: f7d[13],
      idleBase: f7d[15],
      idleError: f7d[20],
      dtc2: f7d[5],
      dtc3: f7d[14],
      dtc4: f7d[17],
      idleSpeedOffset: f7d[19],
      stepperLimit: f7d[31],
    });
  }
  return d;
}

let session = 0;
let userStopped = true;
let ecuId = null;
let demoTimer = null;
const commandQueue = [];

async function establish(my, attempts) {
  for (let a = 1; a <= attempts; a++) {
    if (my !== session) return false;
    try {
      if (!linkConnected()) await openLink();
    } catch (e) {
      log(`✗ ${transportKind === 'usb' ? 'USB' : 'Bluetooth'}接続失敗: ${e.message}`);
      if (a < attempts) await sleep(CONNECT_RETRY_DELAY_MS);
      continue;
    }
    if (my !== session) return false;
    const id = await initLink();
    if (id) { ecuId = id; return true; }
    if (a < attempts) await sleep(CONNECT_RETRY_DELAY_MS);
  }
  return false;
}

let got7dEver = false;
let fail7d = 0;
let skip7d = false;
let lastDtc0 = -1;
let lastDtc1 = -1;

let lastRate = null;
async function pollLoop(my) {
  let fails = 0;
  let cycle = 0;
  let last7d = null;
  let rateCount = 0;
  let rateStart = performance.now();
  setState('connected');
  while (my === session) {
    while (commandQueue.length && my === session) {
      const { cmd, label, resolve } = commandQueue.shift();
      const ok = (await sendCommand(cmd)) && (await readExactly(1, ECHO_TIMEOUT_MS)) !== null;
      log(`${ok ? '✓' : '✗'} ${label}（${hex([cmd])}）`);
      resolve(ok);
    }
    if (!linkConnected()) return;
    const f80 = await requestFrame(CMD.REQ_80, FRAME80_SIZE, MIN_FRAME_80);
    const ok = f80 !== null;
    if (ok && !skip7d && (cycle % FRAME7D_EVERY === 0 || !last7d)) {
      const f7d = await requestFrame(CMD.REQ_7D, FRAME7D_SIZE, MIN_FRAME_7D);
      if (f7d) {
        last7d = f7d;
        got7dEver = true;
        fail7d = 0;
      } else {
        fail7d++;
        if (!got7dEver && fail7d >= GIVE_UP_7D_AFTER) {
          skip7d = true;
          log('△ ECUが0x7Dに答えないので、0x80だけで続けます');
        }
      }
    }
    if (my !== session) return;
    if (!ok) {
      fails++;
      if (fails >= POLL_FAILS_BEFORE_RECONNECT || !linkConnected()) return;
      continue;
    }
    fails = 0;
    cycle++;
    if (f80[13] !== lastDtc0 || f80[14] !== lastDtc1) {
      log(`fault bytes changed: dtc0=${hexByte(f80[13])} dtc1=${hexByte(f80[14])} (was ${lastDtc0 < 0 ? 'none' : `${hexByte(lastDtc0)}/${hexByte(lastDtc1)}`})`);
      lastDtc0 = f80[13];
      lastDtc1 = f80[14];
    }
    onData(parseFrames(f80, last7d), true);
    rateCount++;
    if (rateCount === 20) {
      lastRate = (20000 / (performance.now() - rateStart)).toFixed(1);
      $('rateNote').textContent = t('rate', lastRate);
      log(`更新 毎秒 ${lastRate} 回`);
      rateCount = 0;
      rateStart = performance.now();
    }
  }
}

async function reconnectLoop(my) {
  const deadline = performance.now() + AUTO_RECONNECT_WINDOW_MS;
  while (performance.now() < deadline) {
    await sleep(AUTO_RECONNECT_INTERVAL_MS);
    if (my !== session) return false;
    log('つなぎ直し中…');
    if (await establish(my, 1)) {
      log('✓ つなぎ直し成功');
      return true;
    }
  }
  log('✗ 60秒たってもつながらないので諦めました');
  return false;
}

async function runBle() {
  const my = ++session;
  userStopped = false;
  if (state !== 'reconnecting') setState('connecting');
  acquireWakeLock();
  if (!(await establish(my, CONNECT_ATTEMPTS))) {
    if (my === session) failConnection(['connectFailed']);
    return;
  }
  while (my === session) {
    await pollLoop(my);
    if (my !== session) return;
    setState('reconnecting');
    if (!(await reconnectLoop(my))) {
      if (my === session) failConnection(['connectionLost']);
      return;
    }
  }
}

function failConnection(message) {
  session++;
  failQueuedCommands();
  releaseWakeLock();
  closeLink();
  setState('error', message);
}

function onGattDisconnected() {
  log('Bluetoothが切断されました');
  if (!userStopped) abortRead();
}

async function chooseDeviceAndConnect() {
  let picked;
  try {
    picked = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: 'RoverMEMS' }],
      optionalServices: [NUS_SERVICE],
    });
  } catch (e) {
    if (e.name !== 'NotFoundError') {
      log(`エラー: ${e.name} ${e.message}`);
      setState('error', ['btError', e.message]);
    }
    return;
  }
  if (transportKind === 'usb') { userStopped = true; session++; abortRead(); closeLink(); }
  transportKind = 'ble';
  if (device && device !== picked) device.removeEventListener('gattserverdisconnected', onGattDisconnected);
  if (device !== picked) picked.addEventListener('gattserverdisconnected', onGattDisconnected);
  device = picked;
  log(`機器: ${device.name}`);
  runBle();
}

async function chooseUsbAndConnect() {
  let picked;
  try {
    picked = await navigator.serial.requestPort({});
  } catch (e) {
    if (e.name !== 'NotFoundError') {
      log(`エラー: ${e.name} ${e.message}`);
      setState('error', ['usbError', e.message]);
    }
    return;
  }
  if (transportKind === 'ble' && device) { userStopped = true; session++; abortRead(); closeLink(); }
  if (serialPort && serialPort !== picked) { userStopped = true; session++; abortRead(); await closeSerial(); }
  transportKind = 'usb';
  serialPort = picked;
  const info = picked.getInfo ? picked.getInfo() : {};
  log(`USB機器: vendor=${info.usbVendorId} product=${info.usbProductId}`);
  runBle();
}

function reconnectNow() {
  if (!hasTarget() || state === 'demo') return;
  log('手動でつなぎ直し');
  closeLink();
  setState('reconnecting');
  runBle();
}

function stopAll() {
  userStopped = true;
  session++;
  abortRead();
  failQueuedCommands();
  if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
  closeLink();
  releaseWakeLock();
  stopLogging();
  setState('idle');
}

function failQueuedCommands() {
  while (commandQueue.length) commandQueue.shift().resolve(false);
}
function queueCommand(cmd, label) {
  if (state === 'demo') { log(`（デモ）${label}`); return Promise.resolve(true); }
  if (state !== 'connected') return Promise.resolve(false);
  return new Promise((resolve) => { commandQueue.push({ cmd, label, resolve }); });
}

let wakeLock = null;
async function acquireWakeLock() {
  if (window.native) window.native.keepAwake(true);
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (e) {  }
}
function releaseWakeLock() {
  if (window.native) window.native.keepAwake(false);
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
}

const DEMO_ENGINE_START_S = 5;
const DEMO_CRANK_S = 0.8;
const REV_PEAK_RPM = 5000;
const REV_UP_S = 0.45;
const REV_HOLD_S = 0.2;
const REV_DOWN_S = 2.8;
let demoRevAt = null;
function revProfile(t, idle) {
  if (t < REV_UP_S) return [0.9, idle + (t / REV_UP_S) * (REV_PEAK_RPM - idle)];
  if (t < REV_UP_S + REV_HOLD_S) return [0.9, REV_PEAK_RPM];
  return [0.05, REV_PEAK_RPM - ((t - REV_UP_S - REV_HOLD_S) / REV_DOWN_S) * (REV_PEAK_RPM - idle)];
}

function startDemo() {
  stopAll();
  const my = ++session;
  demoRevAt = null;
  setState('demo');
  acquireWakeLock();
  const start = performance.now();
  demoTimer = setInterval(() => {
    if (my !== session) return;
    const now = performance.now();
    const sinceOn = (now - start) / 1000;
    const sec = sinceOn - DEMO_ENGINE_START_S - DEMO_CRANK_S;
    const phase = ((sec % 20) + 20) % 20;
    let rev = 0;
    if (phase >= 8 && phase < 11) rev = (phase - 8) / 3;
    else if (phase >= 11 && phase < 14) rev = 1;
    else if (phase >= 14 && phase < 17) rev = 1 - (phase - 14) / 3;
    const wobble = Math.sin(sec * 2.3) * 25;
    const d = {
      rpm: Math.round(860 + wobble + rev * 2400),
      coolant: Math.round(Math.min(88, 62 + Math.max(0, sec) * 0.6)),
      intake: 34 + (Math.round(sec * 0.05) % 3),
      map: Math.round(34 + rev * 30 + Math.sin(sec) * 1.5),
      battery: 14.1 + Math.sin(sec * 0.7) * 0.08,
      tpsV: 0.56 + rev * 1.4,
      parkNeutral: false,
      faults: { coolant: false, intake: false, fuelPump: false, throttle: false },
      idleSwitch: rev > 0, iac: 45, idleDeviation: Math.round(wobble), ignition: 12 + rev * 18,
      coilMs: 3.2, throttleAngle: rev * 40, afr: 14.7, lambdaMv: Math.round(450 + Math.sin(sec * 5) * 380),
      lambdaFreq: 12, lambdaDuty: 50, lambdaStatus: true, closedLoop: rev === 0, ltft: 2, stft: 0,
      canister: 0, idleBase: 30, idleError: 0, ambient: 200, fuelTemp: 200, dtc0: 0, dtc1: 0, dtc2: 0, dtc3: 0, dtc4: 0, idleHot: 30, idleSpeedOffset: 0,
      stepperLimit: 0, iacFb: null, gearSignal: false,
    };
    if (sec < 0) {
      const cranking = sinceOn >= DEMO_ENGINE_START_S;
      Object.assign(d, {
        rpm: cranking ? 220 + Math.round(Math.random() * 30 - 15) : 0,
        battery: cranking ? 10.8 : 12.4, map: 98, tpsV: 0.56, coolant: 62, ignition: 0,
        idleSwitch: false, closedLoop: false, lambdaMv: 450, throttleAngle: 0,
      });
    } else {
      const revT = demoRevAt == null ? null : (now - demoRevAt) / 1000;
      if (revT != null && revT <= REV_UP_S + REV_HOLD_S + REV_DOWN_S) {
        const [load, rpm] = revProfile(revT, 860);
        Object.assign(d, {
          rpm: Math.round(rpm), map: Math.round(30 + load * 60), tpsV: 0.56 + load * 3.4,
          throttleAngle: load * 80, idleSwitch: load >= 0.1, closedLoop: false,
        });
      }
    }
    onData(d, false);
  }, 250);
}

let dbPromise = null;
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('rovermems', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore('logs', { keyPath: 'id' });
        db.createObjectStore('chunks', { autoIncrement: true }).createIndex('logId', 'logId');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {  }
  }
  return dbPromise;
}
function txDone(tr) {
  return new Promise((resolve, reject) => {
    tr.oncomplete = () => resolve();
    tr.onerror = () => reject(tr.error);
    tr.onabort = () => reject(tr.error);
  });
}
function reqResult(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function listLogs() {
  const db = await openDb();
  const all = await reqResult(db.transaction('logs').objectStore('logs').getAll());
  return all.sort((a, b) => b.created - a.created);
}
async function readLogText(id) {
  const db = await openDb();
  const tr = db.transaction('chunks');
  const chunks = await reqResult(tr.objectStore('chunks').index('logId').getAll(IDBKeyRange.only(id)));
  return chunks.map((c) => c.text).join('');
}
async function deleteLog(id) {
  const db = await openDb();
  const tr = db.transaction(['logs', 'chunks'], 'readwrite');
  tr.objectStore('logs').delete(id);
  const keys = await reqResult(tr.objectStore('chunks').index('logId').getAllKeys(IDBKeyRange.only(id)));
  for (const k of keys) tr.objectStore('chunks').delete(k);
  await txDone(tr);
}
async function enforceRetention() {
  const logs = await listLogs();
  for (const old of logs.slice(MAX_LOG_FILES)) await deleteLog(old.id);
}

const logger = { cur: null, buf: [], lastSampleAt: 0, writing: Promise.resolve() };

function formatClock(date, withMs) {
  const base = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return withMs ? `${base}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}` : base;
}
function logFileName(date) {
  return `rovermems_${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
    + `_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}.csv`;
}
function floatText(x, digits) {
  const v = Number(x.toFixed(digits));
  return Number.isInteger(v) ? v.toFixed(1) : String(v);
}
function fixed(x, digits) {
  return x == null ? '' : x.toFixed(digits);
}
function hexByte(x) {
  return x == null ? '' : '0x' + x.toString(16).toUpperCase().padStart(2, '0');
}
function logSample(d) {
  const now = new Date();
  if (!logger.cur) {
    logger.cur = { id: now.getTime(), name: logFileName(now), created: now.getTime(), updated: now.getTime(), size: 0 };
    logger.buf = [LOG_HEADER];
    log(`ログ記録開始 ${logger.cur.name}`);
    updateRecordingLine();
  }
  logger.lastSampleAt = Date.now();
  logger.buf.push([
    formatClock(now, true), d.rpm, d.coolant, d.intake, floatText(d.tpsV, 2), d.map, d.iac,
    floatText(d.battery, 1), d.idleSwitch, d.closedLoop ?? '', d.lambdaMv ?? '',
    d.ambient, d.fuelTemp, fixed(d.throttleAngle, 1), fixed(d.afr, 1), d.parkNeutral,
    d.faults.coolant, d.faults.intake, d.faults.fuelPump, d.faults.throttle,
    d.idleDeviation, d.idleError ?? '', d.idleBase ?? '', fixed(d.ignition, 1), fixed(d.coilMs, 3),
    d.lambdaFreq ?? '', d.lambdaDuty ?? '', d.lambdaStatus ?? '', d.ltft ?? '', d.stft ?? '',
    d.canister ?? '', hexByte(d.dtc2), hexByte(d.dtc3), hexByte(d.dtc4), d.idleHot ?? '', d.idleSpeedOffset ?? '',
    hexByte(d.dtc0), hexByte(d.dtc1),
    d.crankshaftPos ?? '', d.advanceOffset ?? '',
    '',
    d.stepperLimit ?? '', d.iacFb ?? '', d.gearSignal ?? '',
  ].join(','));
}
function flushLog() {
  const cur = logger.cur;
  if (!cur || !logger.buf.length) return logger.writing;
  const text = logger.buf.join('\n') + '\n';
  logger.buf = [];
  cur.size += text.length;
  cur.updated = Date.now();
  const meta = { ...cur };
  logger.writing = logger.writing.then(async () => {
    const db = await openDb();
    const tr = db.transaction(['logs', 'chunks'], 'readwrite');
    tr.objectStore('logs').put(meta);
    tr.objectStore('chunks').add({ logId: meta.id, text });
    await txDone(tr);
  }).catch((e) => log(`✗ ログ保存失敗: ${e.message}`));
  return logger.writing;
}
function stopLogging() {
  if (!logger.cur) return;
  const name = logger.cur.name;
  flushLog();
  logger.cur = null;
  logger.writing = logger.writing.then(enforceRetention).catch(() => {});
  log(`ログ記録終了 ${name}`);
  updateRecordingLine();
}
setInterval(() => {
  if (!logger.cur) return;
  flushLog();
  if (Date.now() - logger.lastSampleAt > LOG_AUTO_STOP_AFTER_MS) stopLogging();
}, LOG_FLUSH_INTERVAL_MS);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushLog();
  else if (['connected', 'connecting', 'reconnecting', 'demo'].includes(state)) acquireWakeLock();
});
window.addEventListener('pagehide', () => { flushLog(); });

let state = 'idle';
let stateMessage = null;
let screen = 'connect';
let mode = 'simple';
const MODES = ['simple', 'detail', 'charts', 'analog'];
function savedMode() { const m = store('lastMode'); return MODES.includes(m) ? m : 'simple'; }
let faceSkin = store('faceSkin') === 'black' ? 'black' : 'cream';
let movement = store('movement') === 'chrono' ? 'chrono' : 'smooth';
let backStack = [];
let lastData = null;
let history = [];

function isLive() { return ['connecting', 'connected', 'reconnecting', 'demo'].includes(state); }

const GLITCH_CONFIRM_MS = 1000;
let glitchHeld = false;
let glitchTimer = null;
function isGlitch(last, now) {
  if (now.rpm > 8000 || now.coolant > 130 || now.intake > 130 || now.ignition > 60) return true;
  if (!last) return false;
  return Math.abs(now.rpm - last.rpm) > 1500 || Math.abs(now.coolant - last.coolant) > 15
    || Math.abs(now.intake - last.intake) > 15 || Math.abs(now.ignition - last.ignition) > 25;
}
function resetGlitchFilter() {
  clearTimeout(glitchTimer);
  glitchHeld = false;
}
function showData(d) {
  resetGlitchFilter();
  lastData = d;
  history.push(d);
  if (history.length > MAX_HISTORY_SIZE) history.shift();
  render();
}

function onData(d, record) {
  requestOpeningOnce();
  if (record) logSample(d);
  clearTimeout(glitchTimer);
  if (!glitchHeld && isGlitch(lastData, d)) {
    glitchHeld = true;
    glitchTimer = setTimeout(() => showData(d), GLITCH_CONFIRM_MS);
    return;
  }
  showData(d);
}

function setState(next, message) {
  const wasLive = isLive();
  state = next;
  stateMessage = message || null;
  const live = isLive();
  if (live && !wasLive) {
    mode = savedMode();
    resetOpening();
    resetGlitchFilter();
    history = [];
    lastData = null;
    showScreen('live', false);
  }
  if (!live) {
    resetGlitchFilter();
    lastData = null;
    history = [];
    if (screen === 'live' || screen === 'actuator') { backStack = []; showScreen('connect', false); }
  }
  updateStateTexts();
  updateBar();
  render();
}
function updateStateTexts() {
  $('connectMsg').hidden = !stateMessage;
  $('connectMsg').textContent = stateMessage ? t(...stateMessage) : '';
  $('btnReconnect').hidden = !(state === 'error' && hasTarget());
  $('btnConnect').textContent = t('connectBt');
  $('btnConnectUsb').textContent = t('connectUsb');
  $('btnStop').textContent = state === 'demo' ? t('exitDemo') : t('disconnect');
  $('versionNote').textContent = t('version', APP_VERSION);
}

function showScreen(name, pushBack = true) {
  if (pushBack && screen !== name) backStack.push(screen);
  screen = name;
  const sections = {
    connect: 'viewConnect', live: 'viewLive', actuator: 'viewActuator', logs: 'viewLogs', logchart: 'viewLogChart',
  };
  const analog = name === 'live' && mode === 'analog';
  for (const [key, id] of Object.entries(sections)) $(id).hidden = key !== name || analog;
  $('viewAnalog').hidden = !analog;
  if (analog) wakeControls();
  else {
    $('styleMenu').hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  if (name === 'logs') refreshLogList();
  updateBar();
  render();
  window.scrollTo(0, 0);
}
function goBack() {
  let prev = backStack.pop() || 'connect';
  if ((prev === 'live' || prev === 'actuator') && !isLive()) prev = 'connect';
  showScreen(prev, false);
}
function setMode(next) {
  mode = next;
  store('lastMode', next);
  showScreen('live', false);
}

function statusLabel() {
  switch (state) {
    case 'connecting': return [t('statusConnecting'), 'warn'];
    case 'connected': return [t('statusConnected', transportKind === 'usb' ? 'USB' : 'Bluetooth'), 'ok', ecuId ? t('idSuffix', ecuId) : ''];
    case 'reconnecting': return [t('statusReconnecting'), 'warn'];
    case 'demo': return [t('statusDemo'), 'demo'];
    default: return [t('statusDisconnected'), ''];
  }
}
function updateBar() {
  const [text, cls, tip] = statusLabel();
  $('barTitle').textContent = text;
  $('barTitle').title = tip || '';
  $('barTitle').className = `title badge ${cls}`;
  const active = screen === 'live' ? mode : screen === 'logchart' ? 'logs' : screen;
  for (const b of $('tabs').children) {
    b.classList.toggle('active', b.dataset.tab === active);
    b.disabled = !isLive() && !['connect', 'logs'].includes(b.dataset.tab);
  }
  $('btnStop').hidden = !isLive();
  const reconnecting = state === 'reconnecting' || state === 'error';
  $('btnAnalogReconnect').hidden = !reconnecting;
  $('btnRev').hidden = state !== 'demo';
}

function openTab(tab) {
  if (['simple', 'detail', 'charts', 'analog'].includes(tab)) {
    if (!isLive()) return;
    setMode(tab);
  } else if (tab === 'actuator') {
    if (isLive()) showScreen('actuator', false);
  } else {
    showScreen(tab, false);
  }
}

const AUTO_NIGHT = false;
let nightOverride = null;
function isAutoNight() {
  if (!AUTO_NIGHT) return false;
  const h = new Date().getHours();
  return h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR;
}
function applyNight() {
  const night = nightOverride ?? isAutoNight();
  $('nightOverlay').hidden = !night;
  document.body.classList.toggle('night', night);
  $('btnNight').textContent = night ? '☀️' : '🌙';
}
function toggleNight() {
  nightOverride = !(nightOverride ?? isAutoNight());
  applyNight();
}

function dialAngle(dial, v) {
  const pts = dial.scale;
  const clamped = Math.min(Math.max(v, pts[0][0]), pts[pts.length - 1][0]);
  let i = 0;
  while (i < pts.length - 2 && clamped > pts[i + 1][0]) i++;
  const [v0, f0] = pts[i];
  const [v1, f1] = pts[i + 1];
  const frac = f0 + ((clamped - v0) / (v1 - v0 || 1)) * (f1 - f0);
  return DIAL_START_DEG + frac * DIAL_SWEEP_DEG;
}

function setupDials() {
  DIAL_ORDER.forEach((key, slot) => {
    const dial = DIALS[key];
    const el = $(`gauge${slot}`);
    el.querySelector('.face').src = faceSrc(key);
    el.querySelector('.needle.main').src = needleSrc();
    el.classList.toggle('with-spy', usesChrono(key));
    const box = el.querySelector('.digital');
    box.style.top = `${dial.box.top * 100}%`;
    box.style.height = `${dial.box.h * 100}%`;
    box.style.width = `${dial.box.w * 100}%`;
    box.style.fontSize = `${dial.box.h * 80}cqw`;
    el.querySelector('.digital span').textContent = '--';
    resetNeedle(slot);
    el.style.setProperty('--rot', `${rot(dial, dial.min)}deg`);
    el.style.setProperty('--spy', `${rot(dial, dial.min)}deg`);
  });
}

const NEEDLE_ANIMATION_MS = 150;
const CHRONO_CYCLE_MS = 500;
const CHRONO_FULLSCALE_PER_S = 1.3;
const SPY_HOLD_MS = 2000;
const SPY_SINK_DEG_PER_S = 270;
const OPENING_UP_MS = 1500;
const OPENING_DOWN_MS = 1500;
const OPENING_START_DELAY_MS = 800;
const SPY_GLIDE_MS = 900;
const SPY_PARK_RPM = 4000;

const needles = DIAL_ORDER.map(() => ({}));
let lastChronoAt = 0;
let opening = null;
let openingPending = false;
let openingRequested = false;
let needleFrame = null;

function rot(dial, v) { return dialAngle(dial, v) - 270; }
function usesChrono(key) { return key === 'rpm' && movement === 'chrono'; }
function resetNeedle(slot) {
  needles[slot] = { deg: null, from: 0, to: null, t0: 0, dur: 1, chrono: null, spy: null, lastPush: 0, lastFrame: 0, glideTo: null, glideFrom: 0, glideT0: 0 };
}
function resetOpening() {
  openingRequested = false;
  openingPending = false;
  opening = null;
  DIAL_ORDER.forEach((_k, slot) => resetNeedle(slot));
}
function requestOpeningOnce() {
  if (openingRequested || !(state === 'connected' || state === 'demo')) return;
  openingRequested = true;
  const my = session;
  setTimeout(() => {
    if (my !== session) return;
    openingPending = true;
    startNeedles();
  }, OPENING_START_DELAY_MS);
}
function startNeedles() {
  if (needleFrame == null) needleFrame = requestAnimationFrame(needleLoop);
}
function needleLoop(now) {
  needleFrame = null;
  const d = lastData;
  if (!(screen === 'live' && mode === 'analog' && d)) return;
  if (openingPending && !opening) { openingPending = false; opening = { t0: now }; }
  let sweep = null;
  if (opening) {
    const e = now - opening.t0;
    if (e < OPENING_UP_MS) sweep = e / OPENING_UP_MS;
    else if (e < OPENING_UP_MS + OPENING_DOWN_MS) sweep = 1 - (e - OPENING_UP_MS) / OPENING_DOWN_MS;
    else {
      opening = null;
      DIAL_ORDER.forEach((key, slot) => {
        if (key === 'rpm') Object.assign(needles[slot], { glideTo: rot(DIALS.rpm, SPY_PARK_RPM), glideT0: 0 });
      });
    }
  }
  const chronoTick = now - lastChronoAt >= CHRONO_CYCLE_MS;
  if (chronoTick) lastChronoAt = now;
  DIAL_ORDER.forEach((key, slot) => {
    const dial = DIALS[key];
    const n = needles[slot];
    const value = dial.value(d);
    const chrono = usesChrono(key);
    if (n.chrono == null || chronoTick) n.chrono = value;
    if (sweep != null) {
      n.deg = rot(dial, dial.min + (dial.max - dial.min) * sweep);
      n.to = null;
    } else {
      const target = rot(dial, chrono ? n.chrono : value);
      if (n.deg == null) n.deg = target;
      if (n.to !== target) {
        n.from = n.deg;
        n.to = target;
        n.t0 = now;
        n.dur = chrono
          ? Math.min(800, Math.max(15, (Math.abs(target - n.deg) / (DIAL_SWEEP_DEG * CHRONO_FULLSCALE_PER_S)) * 1000))
          : NEEDLE_ANIMATION_MS;
      }
      n.deg = n.from + (n.to - n.from) * Math.min(1, (now - n.t0) / n.dur);
    }
    if (chrono) {
      const dt = n.lastFrame ? (now - n.lastFrame) / 1000 : 0;
      if (n.spy == null) n.spy = n.deg;
      if (sweep != null) {
        n.spy = n.deg;
        n.lastPush = now;
        n.glideT0 = 0;
      } else if (n.glideTo != null) {
        if (!n.glideT0) { n.glideT0 = now; n.glideFrom = n.spy; }
        const t = Math.min(1, (now - n.glideT0) / SPY_GLIDE_MS);
        n.spy = n.glideFrom + (n.glideTo - n.glideFrom) * t * t * (3 - 2 * t);
        if (t >= 1) { n.glideTo = null; n.glideT0 = 0; n.lastPush = now; }
      } else if (n.deg > n.spy) {
        n.spy = n.deg;
        n.lastPush = now;
      } else if (now - n.lastPush > SPY_HOLD_MS && n.spy > n.deg) {
        n.spy = Math.max(n.deg, n.spy - SPY_SINK_DEG_PER_S * dt);
      }
    }
    n.lastFrame = now;
    const el = $(`gauge${slot}`);
    el.style.setProperty('--rot', `${n.deg}deg`);
    if (chrono) el.style.setProperty('--spy', `${n.spy}deg`);
  });
  needleFrame = requestAnimationFrame(needleLoop);
}

function buildStyleMenu() {
  const menu = $('styleMenu');
  menu.innerHTML = '';
  const head = (key) => {
    const h = document.createElement('div');
    h.className = 'head';
    h.textContent = t(key);
    menu.append(h);
  };
  const item = (label, on, choose) => {
    const b = document.createElement('button');
    b.textContent = (on ? '● ' : '○ ') + label;
    b.addEventListener('click', (e) => { e.stopPropagation(); choose(); buildStyleMenu(); });
    menu.append(b);
  };
  head('styleFace');
  item(t('faceCream'), faceSkin === 'cream', () => setFaceSkin('cream'));
  item(t('faceBlack'), faceSkin === 'black', () => setFaceSkin('black'));
  menu.append(document.createElement('hr'));
  head('styleNeedle');
  item(t('needleSmooth'), movement === 'smooth', () => setMovement('smooth'));
  item(t('needleChrono'), movement === 'chrono', () => setMovement('chrono'));
}
function setFaceSkin(v) { faceSkin = v; store('faceSkin', v); setupDials(); render(); }
function setMovement(v) { movement = v; store('movement', v); setupDials(); render(); }

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else $('viewAnalog').requestFullscreen().catch(() => {});
}

let ctrlTimer = null;
function wakeControls() {
  $('viewAnalog').classList.remove('dim');
  clearTimeout(ctrlTimer);
  ctrlTimer = setTimeout(() => $('viewAnalog').classList.add('dim'), 4000);
}

function hasFault(d) { return FAULTS.some((f) => d.faults[f.key]); }

function detailRows(d) {
  const onOff = (b) => (b == null ? '--' : b ? t('enabled') : t('disabled'));
  const num = (v, digits, unit) => (v == null ? '--' : `${digits == null ? v : v.toFixed(digits)}${unit || ''}`);
  const L = (ja, en) => (lang === 'en' ? en : ja);
  return [
    [L('回転数', 'Engine Speed'), `${d.rpm} rpm`, 'rpm'],
    [L('水温', 'Coolant Temp'), `${d.coolant} °C`, 'coolant'],
    [L('吸気温度', 'Intake Air Temp'), `${d.intake} °C`, 'intake'],
    ['MAP', `${d.map} kPa`, 'map'],
    [L('スロットル電圧', 'Throttle Voltage'), `${d.tpsV.toFixed(2)} V`, 'throttleV'],
    [L('スロットル開度', 'Throttle Angle'), num(d.throttleAngle, 0, ' °'), 'throttleAngle'],
    [L('アイドル回転偏差', 'Idle Speed Deviation'), `${d.idleDeviation}`, 'idleDev'],
    [L('ラムダ電圧', 'Lambda Voltage'), num(d.lambdaMv, null, ' mV'), 'lambda'],
    [L('IACポジション', 'IAC Position'), `${d.iac}`, 'iac'],
    [L('バッテリー電圧', 'Battery Voltage'), `${d.battery.toFixed(2)} V`, 'battery'],
    [L('ラムダセンサー状態', 'Lambda Sensor Status'), onOff(d.lambdaStatus), 'lambdaStatus'],
    [L('クローズドループ', 'Closed Loop'), onOff(d.closedLoop), 'closedLoop'],
    [L('アイドルベース位置', 'Idle Base Position'), num(d.idleBase), 'idleBase'],
    [L('アイドルエラー', 'Idle Error'), num(d.idleError), 'idleError'],
    [L('点火進角', 'Ign. Advance'), `${d.ignition.toFixed(1)} °`, 'ignition'],
    [L('燃料トリム(長期)', 'Fuel Trim (Long)'), d.ltft == null ? '--' : signed(d.ltft), 'trimLong'],
    [L('燃料トリム(短期)', 'Fuel Trim (Short)'), d.stft == null ? '--' : signed(d.stft), 'trimShort'],
    [L('キャニスターパージデューティ比', 'Canister Purge Duty Cycle'), num(d.canister), 'canister'],
    [L('アクセルペダルスイッチ', 'Accelerator Pedal Switch'), d.idleSwitch ? 'ON' : 'OFF', 'idleSwitch'],
    [L('ギア信号', 'Gear Signal'), d.gearSignal ? 'ON' : 'OFF', 'gearSignal'],
    [L('コイル時間', 'Coil Time'), `${Math.round(d.coilMs * 1000)} µs`, 'coil'],
  ];
}

function showHelp(title, text, range) {
  $('infoTitle').textContent = title;
  $('infoDesc').textContent = text;
  $('infoRange').textContent = range || '';
  $('infoRange').hidden = !range;
  $('infoDialog').showModal();
}
function helpButton(onClick) {
  const b = document.createElement('button');
  b.className = 'info';
  b.textContent = '？';
  b.addEventListener('click', onClick);
  return b;
}

function fillTable(table, rows) {
  if (table.rows.length !== rows.length) {
    table.innerHTML = '';
    for (let i = 0; i < rows.length; i++) table.insertRow().append(document.createElement('td'), document.createElement('td'));
  }
  rows.forEach(([label, value, help], i) => {
    const [a, b] = table.rows[i].cells;
    if (a.dataset.label !== label) {
      a.dataset.label = label;
      a.textContent = label;
      if (help) a.append(helpButton(() => showHelp(label, tx(HELP[help]))));
    }
    if (typeof value === 'string') {
      if (b.textContent !== value) b.textContent = value;
    } else {
      b.replaceChildren(value);
    }
  });
}
function faultCell(isFaulty) {
  const span = document.createElement('span');
  span.className = 'fault-cell';
  const lamp = document.createElement('i');
  lamp.className = 'fault-lamp' + (isFaulty ? ' on' : '');
  span.append(isFaulty ? t('faultError') : t('faultNormal'), lamp);
  return span;
}

function drawLineChart(canvas, values, timeLabels) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const css = getComputedStyle(document.documentElement);
  const lineColor = css.getPropertyValue('--accent').trim();
  const muted = css.getPropertyValue('--muted').trim();
  const clean = values.filter((v) => v != null && !Number.isNaN(v));
  if (clean.length < 2) return;
  const timeStrip = timeLabels && timeLabels.length ? 20 : 0;
  const plotH = h - timeStrip;
  let min = Infinity;
  let max = -Infinity;
  for (const v of clean) { if (v < min) min = v; if (v > max) max = v; }
  const range = max - min > 0.0001 ? max - min : 1;
  const axisW = 46;
  const chartW = w - axisW;
  const stepX = chartW / (values.length - 1);
  ctx.font = '11px -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  for (const f of [0, 0.5, 1]) {
    const y = plotH - f * (plotH - 2) - 1;
    ctx.strokeStyle = muted;
    ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.moveTo(axisW, y); ctx.lineTo(w, y); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = muted;
    const v = min + f * range;
    ctx.fillText(Number.isInteger(v) ? String(v) : v.toFixed(1), 2, Math.min(Math.max(y, 7), plotH - 6));
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  let started = false;
  values.forEach((v, i) => {
    if (v == null || Number.isNaN(v)) return;
    const x = axisW + i * stepX;
    const y = plotH - ((v - min) / range) * (plotH - 2) - 1;
    if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
  });
  ctx.stroke();
  if (timeStrip) {
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    timeLabels.forEach((label, i) => {
      const f = timeLabels.length > 1 ? i / (timeLabels.length - 1) : 0;
      const x = Math.min(Math.max(axisW + f * chartW, axisW + 16), w - 16);
      ctx.fillText(label, x, plotH + timeStrip * 0.6);
    });
    ctx.textAlign = 'left';
  }
}
function makeChartCard(label, withTime) {
  const card = document.createElement('div');
  card.className = 'chart-card';
  const l = document.createElement('div');
  l.className = 'label';
  l.textContent = label;
  const canvas = document.createElement('canvas');
  if (withTime) canvas.className = 'with-time';
  card.append(l, canvas);
  return { card, canvas };
}

let liveChartCanvases = [];
function render() {
  const d = lastData;
  updateActuatorAvailability(d);
  if (screen !== 'live') return;

  if (mode === 'analog') {
    $('analogWaiting').hidden = !!d;
    $('dials').style.visibility = d ? '' : 'hidden';
    if (!d) return;
    DIAL_ORDER.forEach((key, slot) => {
      $(`gauge${slot}`).querySelector('.digital span').textContent = DIALS[key].text(d);
    });
    startNeedles();
    for (const lamp of $('lamps').children) lamp.classList.toggle('on', d.faults[lamp.dataset.fault]);
    return;
  }

  $('waiting').hidden = !!d;
  $('banner').hidden = !d;
  $('panelSimple').hidden = !d || mode !== 'simple';
  $('panelDetail').hidden = !d || mode !== 'detail';
  $('panelCharts').hidden = !d || mode !== 'charts';
  if (!d) return;
  const bad = hasFault(d);
  $('banner').textContent = bad ? t('faultBannerNg') : t('faultBannerOk');
  $('banner').className = 'banner' + (bad ? ' ng' : '');

  if (mode === 'simple') {
    for (const el of $('cards').querySelectorAll('.v')) el.textContent = METRICS[el.dataset.metric].fmt(d);
    for (const lamp of $('simpleLamps').children) lamp.classList.toggle('on', d.faults[lamp.dataset.fault]);
  } else if (mode === 'detail') {
    fillTable($('detailRows'), detailRows(d));
    fillTable($('faultRows'), FAULTS.map((f) => [tx(f.label), faultCell(d.faults[f.key])]));
  } else if (mode === 'charts') {
    $('chartsWaiting').hidden = history.length >= 2;
    $('liveCharts').hidden = history.length < 2;
    if (history.length >= 2) {
      LIVE_CHARTS.forEach((c, i) => drawLineChart(liveChartCanvases[i], history.map(c.value)));
    }
  }
}

function updateRecordingLine() {
  const line = $('recordingLine');
  line.hidden = !logger.cur;
  if (logger.cur) line.textContent = t('recording', logger.cur.name);
}
let liveMsgTimer = null;
function showLiveMessage(text) {
  $('liveMsg').textContent = text;
  $('liveMsg').hidden = false;
  clearTimeout(liveMsgTimer);
  liveMsgTimer = setTimeout(() => { $('liveMsg').hidden = true; }, 2000);
}

let actResultTimer = null;
function showActuatorResult(text, ok) {
  const el = $('actResult');
  el.textContent = text;
  el.className = 'act-result ' + (ok ? 'ok' : 'ng');
  el.hidden = false;
  clearTimeout(actResultTimer);
  actResultTimer = setTimeout(() => { el.hidden = true; }, 2000);
}
function updateActuatorAvailability(d) {
  const canTest = d != null && d.rpm === 0;
  const status = $('actStatus');
  status.textContent = canTest ? t('canTest') : t('cannotTest');
  status.className = 'act-status ' + (canTest ? 'ok' : 'ng');
  for (const b of document.querySelectorAll('.act-btn')) b.disabled = !canTest || b.dataset.unsupported === '1';
}

const logChart = { name: '', meta: null };
async function refreshLogList() {
  if (logger.cur) await flushLog();
  let logs = [];
  try {
    logs = await listLogs();
  } catch (e) {
    log(`✗ ログ一覧の読み込み失敗: ${e.message}`);
  }
  const list = $('logList');
  list.innerHTML = '';
  $('logsEmpty').hidden = logs.length > 0;
  for (const meta of logs) {
    const item = document.createElement('div');
    item.className = 'log-item';
    const created = new Date(meta.created);
    const dateText = `${created.getFullYear()}/${pad(created.getMonth() + 1)}/${pad(created.getDate())} ${formatClock(created)}`;
    const recording = logger.cur && logger.cur.id === meta.id;
    item.innerHTML = '<div class="name"></div><div class="meta"></div><div class="actions"></div>';
    item.querySelector('.name').textContent = meta.name;
    item.querySelector('.meta').textContent = `${dateText} ・ ${(meta.size / 1024).toFixed(1)} KB${recording ? ` ・ ${t('recordingTag')}` : ''}`;
    const actions = item.querySelector('.actions');
    const add = (text, fn, cls) => {
      const b = document.createElement('button');
      b.textContent = text;
      if (cls) b.className = cls;
      b.addEventListener('click', fn);
      actions.append(b);
      return b;
    };
    add(t('viewChart'), () => openLogChart(meta));
    add(t('share'), () => shareLog(meta));
    const del = add(t('delete'), async () => {
      if (!confirm(t('deleteConfirm', meta.name))) return;
      await deleteLog(meta.id);
      refreshLogList();
    }, 'danger');
    if (recording) del.disabled = true;
    list.append(item);
  }
}

async function shareLog(meta) {
  if (logger.cur && logger.cur.id === meta.id) await flushLog();
  const text = await readLogText(meta.id);
  const file = new File([text], meta.name, { type: 'text/csv' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: meta.name });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
    log(`共有できなかったのでダウンロードに切り替え: ${e.message}`);
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = meta.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function parseLogCsv(text) {
  let header = null;
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('#')) header = line.slice(1).split(',');
    else if (header && line.trim()) rows.push(line.split(','));
  }
  if (!header) return [];
  const timeIndex = header.indexOf('time');
  let dayOffset = 0;
  let last = -1;
  const stamps = rows.map((row) => {
    const m = /^(\d+):(\d+):(\d+)(?:\.(\d+))?$/.exec(row[timeIndex] || '');
    if (!m) return null;
    const raw = ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +(m[4] || 0);
    if (last >= 0 && raw + dayOffset < last) dayOffset += 86400000;
    last = raw + dayOffset;
    return last;
  });
  const series = [];
  for (const [name, label] of LOG_COLUMNS) {
    const col = header.indexOf(name);
    if (col < 0) continue;
    const values = [];
    const times = [];
    rows.forEach((row, i) => {
      const v = parseFloat(row[col]);
      if (!Number.isNaN(v) && stamps[i] != null) { values.push(v); times.push(stamps[i]); }
    });
    if (values.length) series.push({ label, values, times });
  }
  return series;
}
function timeAxisLabels(times) {
  if (times.length < 2) return [];
  return [0, 1, 2, 3].map((i) => {
    const ms = times[Math.floor((i / 3) * (times.length - 1))] % 86400000;
    return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}`;
  });
}
async function openLogChart(meta, pushBack = true) {
  logChart.name = meta.name;
  logChart.meta = meta;
  $('logChartName').textContent = meta.name;
  if (screen !== 'logchart') showScreen('logchart', pushBack);
  $('logChartMsg').textContent = t('loading');
  $('logChartMsg').hidden = false;
  $('logCharts').innerHTML = '';
  if (logger.cur && logger.cur.id === meta.id) await flushLog();
  const series = parseLogCsv(await readLogText(meta.id));
  if (!series.length) {
    $('logChartMsg').textContent = t('noChartData');
    return;
  }
  $('logChartMsg').hidden = true;
  const drawn = series.map((s) => {
    const { card, canvas } = makeChartCard(tx(s.label), true);
    $('logCharts').append(card);
    return { s, canvas };
  });
  for (const { s, canvas } of drawn) drawLineChart(canvas, s.values, timeAxisLabels(s.times));
}

function tickClock() { $('clock').textContent = formatClock(new Date()); }

function buildDynamicParts() {
  $('cards').innerHTML = '';
  for (const [key, m] of Object.entries(METRICS)) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="head"><span></span><button class="info">？</button></div><div class="v" data-metric="${key}">--</div>`;
    card.querySelector('.head span').textContent = tx(m.label);
    card.querySelector('.info').addEventListener('click', () => showHelp(tx(m.label), tx(m.desc), tx(m.range)));
    $('cards').appendChild(card);
  }
  $('simpleLamps').innerHTML = '';
  for (const f of FAULTS) {
    const lamp = document.createElement('span');
    lamp.className = 'slamp';
    lamp.dataset.fault = f.key;
    lamp.textContent = `${f.icon}${tx(f.lamp)}`;
    $('simpleLamps').appendChild(lamp);
  }
  $('liveCharts').innerHTML = '';
  liveChartCanvases = LIVE_CHARTS.map((c) => {
    const { card, canvas } = makeChartCard(tx(c.label), false);
    $('liveCharts').append(card);
    return canvas;
  });
  $('lamps').innerHTML = '';
  for (const f of FAULTS) {
    const lamp = document.createElement('span');
    lamp.className = 'lamp';
    lamp.dataset.fault = f.key;
    lamp.title = tx(f.lamp);
    lamp.textContent = f.icon;
    $('lamps').appendChild(lamp);
  }
  $('actRows').innerHTML = '';
  for (const a of ACTUATORS) {
    const row = document.createElement('div');
    row.className = 'act-row';
    const name = document.createElement('div');
    name.className = 'act-name';
    name.textContent = tx(a.label);
    if (a.unsupported) {
      const note = document.createElement('small');
      note.textContent = t('fanNote');
      name.append(note);
    }
    const buttons = document.createElement('div');
    buttons.className = 'act-buttons';
    const addButton = (text, cmd) => {
      const b = document.createElement('button');
      b.className = 'primary act-btn';
      b.textContent = text;
      if (a.unsupported) b.dataset.unsupported = '1';
      b.addEventListener('click', async () => {
        const ok = await queueCommand(cmd, `${a.label.ja} ${text}`);
        showActuatorResult(t(ok ? 'actDone' : 'actFailed', tx(a.label)), ok);
      });
      buttons.append(b);
    };
    if (a.off == null) {
      addButton(t('runTest'), a.on);
    } else {
      addButton('ON', a.on);
      addButton('OFF', a.off);
    }
    row.append(name, buttons);
    $('actRows').appendChild(row);
  }
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('appTitle');
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  $('btnFull').title = t('fullscreen');
  $('btnStyle').title = t('styleTip');
  $('btnRev').title = t('demoRev');
  $('btnLang').textContent = t('langToggle');
  if (!navigator.bluetooth) {
    $('supportNote').innerHTML = '';
    const span = document.createElement('span');
    span.className = 'ng';
    span.textContent = t('noBluetooth');
    $('supportNote').append(span);
  }
  if (lastRate) $('rateNote').textContent = t('rate', lastRate);
  buildDynamicParts();
  updateStateTexts();
  updateRecordingLine();
  updateBar();
  render();
  if (screen === 'logs') refreshLogList();
  if (screen === 'logchart' && logChart.meta) openLogChart(logChart.meta, false);
}
function toggleLanguage() {
  lang = lang === 'ja' ? 'en' : 'ja';
  store('lang', lang);
  applyLanguage();
}

function wireUi() {
  $('btnConnect').addEventListener('click', chooseDeviceAndConnect);
  $('btnConnectUsb').addEventListener('click', chooseUsbAndConnect);
  $('btnReconnect').addEventListener('click', () => { if (hasTarget()) runBle(); });
  $('btnDemo').addEventListener('click', startDemo);
  $('btnStop').addEventListener('click', () => { log('切断ボタン'); stopAll(); });
  $('btnLang').addEventListener('click', toggleLanguage);
  $('btnNight').addEventListener('click', toggleNight);
  for (const b of $('tabs').children) b.addEventListener('click', () => openTab(b.dataset.tab));
  for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', goBack);
  $('btnAnalogReconnect').addEventListener('click', reconnectNow);
  $('btnClearFaults').addEventListener('click', async () => {
    const btn = $('btnClearFaults');
    btn.disabled = true;
    const ok = await queueCommand(CMD.CLEAR_FAULTS, 'エラークリア');
    btn.disabled = false;
    showLiveMessage(ok ? t('clearOk') : t('clearNg'));
  });
  $('btnRev').addEventListener('click', () => { demoRevAt = performance.now(); });
  $('btnStyle').addEventListener('click', (e) => {
    e.stopPropagation();
    buildStyleMenu();
    $('styleMenu').hidden = !$('styleMenu').hidden;
  });
  document.addEventListener('click', (e) => { if (!$('styleMenu').contains(e.target)) $('styleMenu').hidden = true; });
  $('viewAnalog').addEventListener('pointerdown', wakeControls, { capture: true });
  $('viewAnalog').addEventListener('mousemove', wakeControls);
  $('btnFull').addEventListener('click', toggleFullscreen);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F11' && !$('viewAnalog').hidden) { e.preventDefault(); toggleFullscreen(); }
  });
  $('btnFaultHelp').addEventListener('click', () => showHelp(t('faultSection'), tx(HELP.faults)));
  $('btnRefreshLogs').addEventListener('click', refreshLogList);
  $('optRaw').addEventListener('change', (e) => { rawLogging = e.target.checked; });
  $('diag').addEventListener('toggle', () => {
    if ($('diag').open) {
      $('log').textContent = logLines.slice(-500).join('\n') + '\n';
      $('log').scrollTop = $('log').scrollHeight;
    }
  });
  $('btnCopyLog').addEventListener('click', async () => {
    const text = `${navigator.userAgent}\n${logLines.join('\n')}`;
    const btn = $('btnCopyLog');
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = t('copied');
    } catch (e) {
      const range = document.createRange();
      range.selectNodeContents($('log'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = t('selected');
    }
    setTimeout(() => { btn.textContent = t('copyLog'); }, 2500);
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') { $('diag').hidden = !$('diag').hidden; e.preventDefault(); }
  });
  $('btnClearLog').addEventListener('click', () => { logLines.length = 0; $('log').textContent = ''; });
  window.addEventListener('resize', () => render());
}

function setupPicker() {
  if (!window.native) return;
  const dlg = $('devDialog');
  let answered = false;
  const answer = (kind, id) => {
    answered = true;
    window.native.choose(kind, id);
    dlg.close();
  };
  window.native.onDevices((kind, list) => {
    $('devTitle').textContent = t(kind === 'serial' ? 'pickUsbTitle' : 'pickBtTitle');
    const box = $('devList');
    box.textContent = '';
    if (!list.length) {
      const p = document.createElement('p');
      p.className = 'note';
      p.textContent = t(kind === 'serial' ? 'pickNoUsb' : 'pickSearching');
      box.append(p);
    }
    for (const dev of list) {
      const b = document.createElement('button');
      b.className = 'secondary wide';
      b.textContent = dev.name;
      b.addEventListener('click', () => answer(kind, dev.id));
      box.append(b);
    }
    if (!dlg.open) { answered = false; dlg.showModal(); }
    dlg.dataset.kind = kind;
  });
  $('devCancel').addEventListener('click', () => answer(dlg.dataset.kind, ''));
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); answer(dlg.dataset.kind, ''); });
  dlg.addEventListener('close', () => { if (!answered) window.native.choose(dlg.dataset.kind, ''); });
}

function init() {
  setupDials();
  wireUi();
  applyNight();
  setInterval(() => { if (nightOverride == null) applyNight(); }, 60000);
  tickClock();
  setInterval(tickClock, 1000);
  if (!navigator.bluetooth) $('btnConnect').disabled = true;
  if (!navigator.serial) $('btnConnectUsb').disabled = true;
  setupPicker();
  applyLanguage();
  setState('idle');
  log('ページ読み込み');
}

init();
