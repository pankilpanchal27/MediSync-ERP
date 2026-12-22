import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection: HubConnection | undefined;
  
  // Expose an observable for dashboard updates
  private dashboardUpdatedSource = new Subject<void>();
  dashboardUpdated$ = this.dashboardUpdatedSource.asObservable();

  public startConnection = () => {
    // The Hub is at /hubs/dashboard
    const hubUrl = environment.apiUrl.replace('/api', '/hubs/dashboard');
    
    this.hubConnection = new HubConnectionBuilder()
                            .withUrl(hubUrl)
                            .withAutomaticReconnect()
                            .build();

    this.hubConnection
      .start()
      .then(() => {
        console.log('SignalR DashboardHub Connection Started');
        this.addDashboardUpdatedListener();
      })
      .catch(err => console.log('Error while starting connection: ' + err));
  }

  private addDashboardUpdatedListener = () => {
    if (this.hubConnection) {
      this.hubConnection.on('DashboardUpdated', () => {
        this.dashboardUpdatedSource.next();
      });
    }
  }
}
