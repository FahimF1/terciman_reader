"""Pack both pages, so they need no internet.  python3 web/build.py NODE_MODULES CURVE.json
   npm install tesseract.js@7.0.0 tesseract.js-core@7.0.0 @fontsource/amiri @fontsource/alegreya"""
import base64,sys
from pathlib import Path
R=Path(__file__).parent.parent;W=R/'web';N=Path(sys.argv[1])
b64=lambda p:base64.b64encode(p.read_bytes()).decode();txt=lambda p:p.read_text(encoding='utf8')
al=N/'@fontsource/alegreya/files'
FONTS={'L4':b64(al/'alegreya-latin-400-normal.woff2'),'L8':b64(al/'alegreya-latin-800-normal.woff2'),'A4':b64(N/'@fontsource/amiri/files/amiri-arabic-400-normal.woff2')}
def pack(src,out,parts):
    page=txt(W/src)
    for k,v in parts+list(FONTS.items()): page=page.replace('@@'+k+'@@',v)
    (R/'docs'/out).write_text(page,encoding='utf8');print(out,round(len(page)/1e6,2),'MB')
worker=txt(N/'tesseract.js-core/tesseract-core-simd-lstm.wasm.js')+';\nself.TesseractCore=self.TesseractCore||TesseractCore;\n'+txt(N/'tesseract.js/dist/worker.min.js')
pack('explainer.src.html','explainer.html',[('CSS',txt(W/'base.css')),('SCENE',txt(W/'scene.js')),('FILM',txt(W/'film.js')),('CHARTS',txt(W/'charts.js')),('CURVE',txt(Path(sys.argv[2])))])
pack('shell.html','index.html',[('CSS',txt(W/'base.css')),('SCENE',txt(W/'scene.js')),('ENGINE',txt(W/'engine.js')),('DEMO',b64(W/'sample.jpg')),('MODEL',b64(R/'model/terciman.traineddata')),('WORKER',base64.b64encode(worker.encode()).decode()),('TESS',txt(N/'tesseract.js/dist/tesseract.min.js').replace('</script','<\\/script').replace('//# sourceMappingURL=tesseract.min.js.map',''))])
