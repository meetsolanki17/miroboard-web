
import React, { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonAvatar, IonBackButton, IonButtons } from '@ionic/react';

const Profile: React.FC = () => {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        console.log('stored user :: ', storedUser)
    }, []);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonBackButton defaultHref="/chats" />
                    </IonButtons>
                    <IonTitle>Profile</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding">
                {user && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <IonAvatar style={{ width: '100px', height: '100px' }}>
                            <img src={user.profilePhoto || '/img/user_placeholder.png'} alt="user" />
                        </IonAvatar>
                        <h2 style={{ marginTop: '1rem' }}>{user.name}</h2>
                        <p>{user.email}</p>
                    </div>
                )}
            </IonContent>
        </IonPage>
    );
};

export default Profile;
