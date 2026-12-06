export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

export interface Campaign {
  id: string;
  name: string;
  targetEcu: string;
  softwareVersion: string;
  status: CampaignStatus;
  vins: string[];
  createdBy: string;
}

export const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

export class CampaignStore {
  private campaigns = new Map<string, Campaign>();
  private seq = 0;

  constructor() {
    this.create({ name: 'BMS thermal tuning', targetEcu: 'BMS', softwareVersion: '4.12.0', createdBy: 'release-bot' }, 'active');
    this.enroll('OTA-0001', ['ZZZEV1A27RA000101', 'ZZZEV1A29RA000102']);
  }

  list(): Campaign[] {
    return [...this.campaigns.values()].sort((a, b) => a.id.localeCompare(b.id));
  }

  get(id: string): Campaign | undefined {
    return this.campaigns.get(id);
  }

  create(input: Pick<Campaign, 'name' | 'targetEcu' | 'softwareVersion' | 'createdBy'>, status: CampaignStatus = 'draft'): Campaign {
    this.seq += 1;
    const campaign: Campaign = { id: `OTA-${String(this.seq).padStart(4, '0')}`, ...input, status, vins: [] };
    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  enroll(id: string, vins: string[]): Campaign | undefined {
    const campaign = this.campaigns.get(id);
    if (!campaign) return undefined;
    for (const vin of vins) {
      if (!campaign.vins.includes(vin)) campaign.vins.push(vin);
    }
    return campaign;
  }

  forVehicle(vin: string): Campaign[] {
    return this.list().filter((c) => c.vins.includes(vin));
  }
}
