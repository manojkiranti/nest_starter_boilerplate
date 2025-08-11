import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class PdfService {
  constructor(private readonly cfg: ConfigurationService){}

  async generateBrokerNote(data: any): Promise<Buffer> {
    const htmlPath = path.join(__dirname, 'templates', 'broker-note.hbs'); // Path to your HTML file
    const rawHtml = fs.readFileSync(htmlPath, 'utf-8');

    // 🔸 Register helper before compiling
    handlebars.registerHelper('inc', function (value: number) {
      return value + 1;
    });

    handlebars.registerHelper(
      'default',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      (value, fallback) => value || fallback,
    );

    handlebars.registerHelper('formatCurrency', function (value: number) {
      if (typeof value !== 'number') return value;
      return value.toLocaleString('en-AU'); // or 'en-US' or any locale
    });

    handlebars.registerHelper('eachKeyValue', function (context, options) {
      let result = '';
      for (const key in context) {
        if (Object.prototype.hasOwnProperty.call(context, key)) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          result += options.fn({ key, value: context[key] });
        }
      }
      return result;
    });

    handlebars.registerHelper('eq', function (a, b) {
      return a === b;
    });

    handlebars.registerHelper('or', function (a, b) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return a || b;
    });

    handlebars.registerHelper('gt', function (a: number, b: number) {
      return a > b;
    });

    const template = handlebars.compile(rawHtml);
    const renderedHtml = template(data);

    // const browser = await puppeteer.launch({
    //   args: ['--no-sandbox', '--disable-setuid-sandbox'],
    // });
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();

    // await page.setContent(renderedHtml, { waitUntil: 'networkidle0' });
    await page.setContent(renderedHtml, { waitUntil: 'load' });

    const pdfUint8Array = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: '50px', bottom: '50px' },
    });

    await browser.close();
    return Buffer.from(pdfUint8Array);
  }
}
