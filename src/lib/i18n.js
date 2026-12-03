// UI translations only: record titles, notes and catalog metadata stay in their original language.
export const LANGUAGE_STORAGE_KEY = 'light-in-midnight-language'
let language = 'zh'
try { language = localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'zh' } catch { /* Use Chinese when storage is unavailable. */ }
const listeners = new Set()
export const getLanguage = () => language
export const subscribeLanguage = listener => { listeners.add(listener); return () => listeners.delete(listener) }
export const uiLocale = () => language === 'en' ? 'en-US' : 'zh-CN'
export function setLanguage(value) {
  if (!['zh', 'en'].includes(value)) return
  language = value
  try { localStorage.setItem(LANGUAGE_STORAGE_KEY, value) } catch { /* Switching still works for this session. */ }
  if (typeof document !== 'undefined') document.documentElement.lang = uiLocale()
  listeners.forEach(listener => listener())
}
if (typeof document !== 'undefined') document.documentElement.lang = uiLocale()

const english = {
  '米白、靛紫与暖金':'Ivory, indigo and warm gold', '米白、靛紫与午夜蓝':'Ivory, indigo and midnight blue', '旧纸、棕墨与琥珀金':'Old paper, brown ink and amber gold',
  '{0} 个封面缺失或无法用于导出，已替换为标题卡片，作品数不受影响。': '{0} covers unavailable for export. Title cards replace them; the total is unchanged.',
  '共 {0} 件作品 · {1} 张海报': '{0} works · {1} posters', '保存本张 PNG': 'Save this PNG', '保存 PNG': 'Save PNG',
  '进行中':'In progress', '今天完成':'Finish today', '今天搁置':'Pause today', '今天':'Today', '昨天':'Yesterday', '{0}开始':'Started {0}',
  '新增记录':'Add record', '取消':'Cancel', '搜索书名、电影、音乐，或直接输入':'Search books, films or music, or enter a title', '重新选择':'Choose again',
  '当前离线，可上传本机图片并保存记录。':'You’re offline. You can upload a local image and save a record.', '进行中 · 点击记录今天':'In progress · Tap to log today',
  '今日已记录':'Logged today', '目录暂时无法连接，可手动保存或上传图片。':'Catalog unavailable. Enter a title or upload an image.', '搜索中…':'Searching…',
  '手动记录':'Enter manually', '保存记录':'Save record', '持续一段时间':'Over several days', '单日':'Single day', '+ 备注':'+ Note', '选择日期':'Choose date', '备注（可选）':'Note (optional)',
  '{0}年{1}月读完':'Finished {0}-{1}', '加入':'Include', '隐藏':'Hide', '适应一屏':'Fit to screen', '总览封面大小':'Overview cover size', '关闭':'Close',
  '一屏显示':'Fit to screen', '封面大小':'Cover size', '视图设置':'View settings', '视图':'View', '视图调整':'Adjust view', '小':'Small', '大':'Large',
  '海报生成失败，请重试。你的记录仍然保留。':'Could not create the poster. Try again. Your records are saved.', '{0} 年度收藏':'{0} collection',
  '暂时无法分享，请使用保存 PNG。':'Sharing unavailable. Use Save PNG instead.', '年度海报预览':'Annual poster preview', '重试':'Try again', '正在准备封面与海报…':'Preparing covers and poster…',
  '共':'Total ', '件作品 ·':' works · ', '张海报':' posters', '，每张最多 48 件，所有作品均已保留。':'. Up to 48 works per poster; all works are included.',
  '个封面缺失或无法用于导出，已替换为标题卡片，作品数不受影响。':' covers unavailable for export. Title cards replace them; the total is unchanged.',
  '{0} 年度收藏海报，第 {1} 张，共 {2} 张':'{0} collection poster, page {1} of {2}', '上一张海报':'Previous poster', '下一张海报':'Next poster',
  '保存':'Save', '本张':' this', '分享 / 存到相册':'Share / Save to Photos', '也可以长按海报保存图片。':'You can also press and hold the poster to save it.',
  '留下痕迹':'Add record', '返回':'Back', '主导航':'Main navigation', '首页':'Home', '回看':'Review', '设置':'Settings',
  '24 小时罗马钟盘，今天及前六天的记录':'24-hour Roman dial with records from today and the previous six days', '记录今天':'Log today', '编辑记录':'Edit record', '在回看中查看':'View in Review',
  '外观':'Appearance', '选择配色与显示模式。':'Choose colors and display mode.', '配色':'Colors', '显示模式':'Display mode', '年度星图':'Annual sky',
  '演示模式':'Demo mode', '示例数据':'Sample data', '退出演示':'Exit demo', '使用独立的示例记录查看页面。你的记录不受影响。':'Preview with separate sample records. Your records stay unchanged.',
  '查看示例':'View samples', '进入演示模式':'Enter demo mode', '重新生成日期':'Randomize dates', '选择符号':'Choose symbol', '记录符号':'Record symbols', '选择各类别在钟盘与星图中的符号。':'Choose each category’s symbol for the dial and annual sky.',
  '上一期':'Previous period', '下一期':'Next period', '月历':'Calendar', '本周':'Week', '月份':'Month', '年度':'Year', '回看视图':'Review views',
  '{0} 年度星图':'{0} annual sky', '条记录':' records', '按月份分布的星点与持续记录弧线':'Record stars and duration arcs arranged by month', '暂无记录':'No records', '单日记录':'Single-day records', '持续记录':'Records over time',
  '搜索结果':'Search results', '目录暂时无法连接，可手动输入或上传图片。':'Catalog unavailable. Enter a title or upload an image.', '没有搜索结果，可直接保存名称。':'No results. You can save the title directly.',
  '图片保存失败，请重试或清理本机存储空间。':'Could not save the image. Try again or free up device storage.', '已选择的图片':'Selected image', '正在保存图片…':'Saving image…', '更换图片':'Replace image', '上传图片':'Upload image', '移除图片':'Remove image',
  '正在保存到本机…':'Saving to this device…', '图片已保存在本机，可离线查看。':'Image saved on this device and available offline.', '目录封面，联网时加载。':'Catalog cover. Loads when online.', '支持上传本机图片，离线可用。':'Upload a local image for offline access.',
  '类别':'Category', '名称':'Title', '输入名称或搜索作品':'Enter a title or search the catalog', '记录方式':'Record type', '开始日期':'Start date', '记录日期':'Record date', '当前状态':'Status', '完成日期':'Finish date', '搁置日期':'Pause date', '结束日期不能早于开始日期。':'The end date must be on or after the start date.', '备注':'Note',
  '‹ 返回首页':'‹ Back to Home', '年度收藏':'Annual collection', '选择年份':'Choose year', '作品类别':'Categories', '已选':'Selected ', '件':' works', '全选':'Select all', '取消全选':'Deselect all',
  '点按封面可从海报中隐藏，再点一次恢复。':'Tap a cover to exclude it from the poster. Tap again to include it.', '暂无':'No ', '记录':' records', '去记录':'Add a record', '预览并导出':'Preview & export',
  '未找到这条记录':'Record not found', '返回首页':'Back to Home', '删除记录':'Delete record', '新增':'Add', '查看钟盘':'View dial', '进行中的记录':'In-progress records', '正在读':'Reading', '{0} 项':'{0} in progress',
  '查看{0}':'View {0}', '开始':' started', '完成{0}':'Finish {0}', '读完':'Finish', '完成':'Finish', '暂无进行中的记录':'No records in progress', '书籍':'Books', '· 影视':' · Films ', '· 音乐':' · Music ',
  '钟盘':'Record dial', '24 小时 · 从内到外为今天及前六天的记录':'24 hours · Rings show today and the previous six days, from inside out', '近七天记录':'Records from the past seven days', '近七天暂无单日记录':'No single-day records in the past seven days',
  '· 暂无记录':' · No records', '本周暂无记录':'No records this week', '可以切换日期查看。':'Choose another date to view records.', '在首页新增记录。':'Add a record on Home.', '这段时间暂无记录':'No records for this period', '可以切换日期或视图。':'Choose another date or view.',
  '今日时间轴':'Today’s timeline', '今天暂无记录，可在首页新增。':'No records today. Add one on Home.', '请先选择要导出的作品。':'Select works to export first.', '无法创建海报，请重试。':'Could not create a poster. Try again.', '{0} / {1} · 本页 {2} 件':'{0} / {1} · {2} works on this page', '海报生成失败，请重试。':'Could not create the poster. Try again.',
  '影视':'Films', '音乐':'Music', '地点':'Places', '日常':'Everyday', '已完成':'Finished', '已搁置':'Paused', '青绿':'Teal', '浅石色与深青文字':'Pale stone with deep teal text', '蓝灰':'Blue gray', '冷白底与蓝灰文字':'Cool white with blue gray text', '暖褐':'Warm brown', '浅暖灰与褐色文字':'Warm gray with brown text',
  '浅色':'Light', '深色':'Dark', '深色星图':'Night sky', '浅色星图':'Light sky', '圆形':'Circle', '方形':'Square', '三角形':'Triangle', '菱形':'Diamond', '星形':'Star', '六边形':'Hexagon', '随机':'Random',
  '年度书单':'Books of the year', '年度已读':'Books finished', '本':' books', '年度片单':'Films of the year', '年度看过':'Films watched', '部':' films', '年度音乐':'Music of the year', '年度记录':'Works recorded', '件作品':' works',
  '语言':'Language', '界面语言':'Interface language', '已选 {0} / {1} 件':'Selected {0} / {1}', '暂无{0}记录':'No {0} records',
  '共 {0} 条记录':'{0} records', '{0} 条记录':'{0} records', '{0} 项进行中':'{0} in progress',
  'Since {0}':'Since {0}', '开始于 {0}':'Started {0}', '{0} 年度收藏入口':'{0} annual collection',
}
export function translate(key, values = []) {
  if (typeof key !== 'string') return key
  let text = language === 'en' ? english[key] ?? key : key
  if (language === 'en' && Number(values[0]) === 1 && ['本', '部', '件作品', '件'].includes(key)) text = { '本': 'book', '部': 'film', '件作品': 'work', '件': 'work' }[key]
  if (language === 'en' && ['{0} 条记录', '共 {0} 条记录'].includes(key) && Number(values[0]) === 1) text = '{0} record'
  if (language === 'en' && key === '共 {0} 件作品 · {1} 张海报') {
    text = `{0} ${Number(values[0]) === 1 ? 'work' : 'works'} · {1} ${Number(values[1]) === 1 ? 'poster' : 'posters'}`
  }
  return text.replace(/\{(\d+)\}/g, (_, index) => values[Number(index)] ?? '')
}
