import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const L = require('./node_modules/lucide/dist/umd/lucide.js');
const want = `Plus ZoomIn ZoomOut Share2 Download CircleHelp Combine Printer Maximize Minimize Search Folder Star Heart History BarChart3 ChartColumn LayoutGrid Compass Pencil Trash2 Copy Play Users Settings LogOut X Check ChevronLeft ChevronRight ChevronDown Image Clock Upload Shuffle UserPlus Link Crown Trophy Coins ShoppingBag Store Package Gift Sparkles Volume2 VolumeX Eye EyeOff Lock User GraduationCap School Globe Orbit PieChart Calculator FlaskConical BookOpen SpellCheck Languages Fish Leaf Rocket Map TreePalm Gamepad2 Flame Swords Shield Zap Timer Target Flag Castle Ship Sailboat Gem Hammer Move Medal Award Menu Info Lightbulb Wand2 KeyRound Hand DoorOpen Layers ListChecks CheckCircle2 CircleCheck XCircle CircleX ArrowRight Hash Sun Moon Bird Rabbit Cat Dog Turtle Palette Music Bell CalendarDays TrendingUp Percent Grid3x3 RefreshCw Square Circle Triangle Diamond Pause Waves Mountain Anchor Skull Bot Ghost Cookie Puzzle Dices Footprints ArrowUp ArrowDown Minus Smile Pointer Home House`.split(/\s+/);
const out = {}; const miss = [];
for (const n of want) { const node = L.icons[n]; if (!node) { miss.push(n); continue; }
  const kids = node[2] || [];
  out[n] = kids.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
}
const fs = await import('fs');
fs.writeFileSync('icons.js', '/* Icons from Lucide (ISC license, lucide.dev), only the ones this app uses. */\nwindow.QI_ICONS = ' + JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + ';\n');
console.log('icons', Object.keys(out).length, 'missing', miss.join(' '));
