import { Component, inject } from '@angular/core';
import { ApplicationsService } from '../../services/applications.service';
import { AccountClosure } from '../account-closure/account-closure';
import { OffersService } from '../../services/offers.service';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { ProfileSection } from '../profile-section/profile-section';

@Component({
  selector: 'app-participant-home',
  imports: [AccountClosure, ProfileSection],
  templateUrl: './participant-home.html',
})
export class ParticipantHome {
  protected readonly account = inject(ParticipantProfileService).profile;
  private readonly service = inject(OffersService);
  protected readonly offers = this.service.list.total;
  private readonly applications = inject(ApplicationsService);
  protected readonly stats = this.applications.stats;

  constructor() {
    this.service.load();
    this.applications.loadStats();
  }
}
