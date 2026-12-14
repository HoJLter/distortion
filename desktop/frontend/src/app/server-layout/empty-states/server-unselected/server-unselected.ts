import {Component, inject} from '@angular/core';
import {VoiceService} from '../../../shared/services/presentation/voice-service';

@Component({
    imports: [],
    selector: 'server-unselected',
    styleUrl: './server-unselected.css',
    templateUrl: './server-unselected.html',
})
export class ServerUnselected {
    voiceService = inject(VoiceService);
}
