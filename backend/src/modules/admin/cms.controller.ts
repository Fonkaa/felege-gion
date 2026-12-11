import { Controller, Get, Post, Body, Req } from '@nestjs/common';
import { CmsService } from './cms.service';

const CMS_PAGES = ['contact-us', 'about-us', 'terms', 'privacy'];

@Controller('api/v1/admin')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('contact-us')
  async getContactUs() {
    return this.cmsService.getPageContent('contact-us');
  }

  @Get('about-us')
  async getAboutUs() {
    return this.cmsService.getPageContent('about-us');
  }

  @Get('terms')
  async getTerms() {
    return this.cmsService.getPageContent('terms');
  }

  @Get('privacy')
  async getPrivacy() {
    return this.cmsService.getPageContent('privacy');
  }

  // Explicit paths only: no wildcard, so /trips, /cities, /routes etc. are not caught here
  @Post(CMS_PAGES)
  async saveContent(@Req() req: any, @Body() body: { content: string }) {
    const page = String(req.path).split('/').filter(Boolean).pop() as string;
    return this.cmsService.savePageContent(page, body?.content);
  }
}