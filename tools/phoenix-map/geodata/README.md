# 真實地理資料與來源

本目錄為網站使用的靜態地理資料。網站運行時只讀取本站檔案，不連線至 Google Maps、Overpass、OSM API 或 USGS 服務。

## OpenStreetMap 資料

道路、鐵路、水域、土地利用及建築輪廓來源：OpenStreetMap contributors，透過 Geofabrik Arizona 免費 Shapefile 下載後裁切。

- 原始下載：https://download.geofabrik.de/north-america/us/arizona-latest-free.shp.zip
- 資料授權：Open Database License 1.0（ODbL-1.0）
- 授權與署名：https://www.openstreetmap.org/copyright
- 授權全文：https://opendatacommons.org/licenses/odbl/1-0/
- 本目錄 OSM 衍生資料依 ODbL-1.0 提供；保留 `manifest.json` 中的來源、取得時間、原始檔 SHA-256、範圍及要素數量。

`height-supplement.json` 為另外下載的市中心及園區 OSM 高度／樓層標籤，內含查詢範圍、來源 URL、取得時間與回應雜湊。標籤不代表重新實測。

## 地形

來源：USGS 3D Elevation Program Bare Earth DEM Dynamic Service。

- https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer
- https://www.usgs.gov/3d-elevation-program
- USGS 說明 3DEP 產品免費且無使用限制；本次匯出為 512×378 高程樣點，不是 1 公尺網格。
- 服務為多期高程混合，取得時間不代表各網格的測量年份，未逐格重新核實測量年份。實際邊界、查詢參數及取得時間保存在 `terrain.json`。顯示採樣約為東西 203 公尺、南北 243 公尺；以原始高程為基礎，並在本地座標中減去 300 公尺基準。

## 模型精度與顯示方式

- 建築水平輪廓使用來源多邊形，保留中庭孔洞；地圖範圍約 104×92 公里，並非行政邊界完整度保證。
- 有 `height` 標籤者使用標籤高度；只有樓層者按每層 3.2 公尺推算。
- 其餘建築高度為視覺估算：工業／倉儲預設 9 公尺，其餘 6 公尺；不可視為工程測量高度。
- 遠景選用原始資料中的實際建築輪廓作為較低細節模型，並顯示依建築資料生成的密度與土地利用底色；近景按分區載入完整輪廓。底色不是衛星照片。
- 道路寬度與橋梁離地高度依類別／圖層做顯示估算；列車與車流為示意動畫，不代表即時路況或正式營運時刻。
- 沒有 Google 影像、實景外牆貼圖或攝影測量模型。

## 檔案

- `manifest.json`：來源、範圍、要素統計與分區索引。
- `terrain.json`：USGS 高程。
- `buildings/*.json.gz`：完整建築輪廓分區。
- `roads/*.json.gz`：依分區邊界裁切的地方道路與步道。
- `major-lines.json.gz`：主要道路及鐵路。
- `traffic-paths.json.gz`：沿原始道路方向及鐵路生成的動畫路徑。
- `overview-buildings.json.gz`：遠景使用的實際建築輪廓選集。
- `density.bin.gz`、`landcover.bin.gz`：依 OSM 資料生成的遠景底色資料。
- `water.json.gz`：水域輪廓。

## 重新產生

在專案根目錄執行；需 Node.js 與網路。原始 ZIP 約 600 MB，轉換器直接串流讀取，不會展開全州的大型 DBF／SHP。

```powershell
npm ci --prefix scripts/geodata --ignore-scripts
node scripts/geodata/download.mjs
node scripts/geodata/fetch-dem.mjs
node --max-old-space-size=6144 scripts/geodata/compile.mjs
node scripts/geodata/prepare-lod.mjs
node scripts/geodata/enhance-heights.mjs
node scripts/geodata/index-bounds.mjs
node scripts/geodata/build-landcover.mjs
node scripts/geodata/build-paths.mjs
```

可以設定 `PHOENIX_GEO_CACHE` 指定原始檔快取目錄。公開服務可能暫時無法提供資料；高度補充不足的建築仍保留估算標記。
