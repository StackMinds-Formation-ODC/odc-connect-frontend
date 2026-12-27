import { Component, inject } from '@angular/core';
import { OffersService } from '../../services/offers.service';
import { ParticipantProfileService } from '../../services/participant-profile.service';
import { ProfileSection } from '../profile-section/profile-section';

@Component({
  selector: 'app-participant-home',
  imports: [ProfileSection],
  templateUrl: './participant-home.html',
})
export class ParticipantHome {
  protected readonly account = inject(ParticipantProfileService).profile;
  protected readonly offers = inject(OffersService).offers;
}
