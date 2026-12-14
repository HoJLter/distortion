import {Component, inject, Input} from '@angular/core';
import {Router} from '@angular/router';
import {ServersManager} from '../../../services/presentation/servers-manager';
import {ServerModel} from '../../../data/models/desktop-app.models';
import {CdkContextMenuTrigger, CdkMenu, CdkMenuItem} from '@angular/cdk/menu';

@Component({
    imports: [
        CdkContextMenuTrigger,
        CdkMenuItem,
        CdkMenu
    ],
    selector: 'server-item',
    styleUrl: './server-item.css',
    templateUrl: './server-item.html',
})
export class ServerItem {
	@Input({required: true}) server: ServerModel = {
        domain: "undef",
        port: -1
    }
    router = inject(Router);

    serversManager = inject(ServersManager)

    name:string = "SV";
    color = "#000000"
    color_hover = "#ffffff"

    ngOnInit() {
        this.name = this.nameFromDomain(this.server.domain)
        this.color = this.hslFromDomain(this.server.domain, 50, 40)
        this.color_hover = this.hslFromDomain(this.server.domain, 50, 30)
    }

    private nameFromDomain(domain: string): string {
        return domain
            .split('.')
            .filter(part => part.length > 0)
            .map(part => part[0].toUpperCase())
            .join('');
    }

    private hslFromDomain(domain: string, saturation = 65, lightness = 55){
        let hash = 0;
        for (let i = 0; i < domain.length; i++) {
            hash += domain.charCodeAt(i);
        }

        return `hsl(${hash % 360}, ${saturation}%, ${lightness}%)`
    }

    choose() {
        this.serversManager.selectServer(this.server);
        this.router.navigate(['/connecting']);
    }

    remove() {
        this.serversManager.removeServer(this.server);
    }
}

