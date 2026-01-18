import { NextResponse } from 'next/server';
// @ts-ignore
import PDFParser from 'pdf2json';

export const runtime = 'nodejs';

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            console.error('Upload Error: No file provided');
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        console.log(`Processing file: ${file.name}, Size: ${file.size} bytes`);

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const pdfParser = new PDFParser(null, true);

        return new Promise<NextResponse>((resolve) => {
            // Safety timeout
            const timeout = setTimeout(() => {
                console.error("PDF Parsing Timed Out");
                resolve(NextResponse.json({ error: 'PDF parsing timed out - try a smaller file or copy text manually' }, { status: 504 }));
            }, 15000);

            pdfParser.on("pdfParser_dataError", (errData: any) => {
                clearTimeout(timeout);
                console.error("PDF Parse Error:", errData.parserError);
                resolve(NextResponse.json({ error: `Failed to parse PDF: ${errData.parserError}` }, { status: 500 }));
            });

            pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
                clearTimeout(timeout);
                try {
                    const text = pdfParser.getRawTextContent();
                    console.log(`Success: Extracted ${text.length} characters`);
                    resolve(NextResponse.json({ text }));
                } catch (e: any) {
                    console.error("Text Extraction Error:", e);
                    resolve(NextResponse.json({ error: 'Failed to extract text content' }, { status: 500 }));
                }
            });

            // Parse
            try {
                pdfParser.parseBuffer(buffer);
            } catch (e: any) {
                clearTimeout(timeout);
                console.error("Buffer Parse Exception:", e);
                resolve(NextResponse.json({ error: `Exception parsing PDF: ${e.message}` }, { status: 500 }));
            }
        });
    } catch (e: any) {
        console.error("General Upload Exception:", e);
        return NextResponse.json({ error: `Server Error: ${e.message}` }, { status: 500 });
    }
}
