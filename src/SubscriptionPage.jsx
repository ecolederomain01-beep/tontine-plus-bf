
import React from 'react'

const plans = [
  {
    id: 'standard',
    name: 'STANDARD',
    price: '2 000',
    description: 'Pour les petites tontines.',
    features: [
      '1 tontine maximum',
      '20 membres maximum',
      'Suivi des cotisations',
      'Calendrier des échéances',
      'Tableau de bord simple'
    ]
  },
  {
    id: 'pro',
    name: 'PRO',
    price: '5 000',
    description: 'Pour les gestionnaires actifs.',
    features: [
      '5 tontines maximum',
      '100 membres par tontine',
      'Historique complet',
      'Suivi des retards',
      'Rapports et statistiques',
      'Export des données'
    ],
    popular: true
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    price: '7 000',
    description: 'Pour les gestionnaires professionnels.',
    features: [
      'Tontines illimitées',
      'Membres illimités',
      'Toutes les fonctionnalités Pro',
      'Plusieurs gestionnaires',
      'Rapports financiers avancés',
      'Assistance prioritaire'
    ]
  }
]

export default function SubscriptionPage({ subscription }) {
  const trialActive =
    subscription?.is_trial &&
    subscription?.ends_at &&
    new Date(subscription.ends_at) > new Date()

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f3f7f4',
      padding: '28px 16px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ maxWidth: 1050, margin: 'auto' }}>
        <h1 style={{ color: '#124b36' }}>
          TONTINE <span style={{ color: '#d9a52b' }}>PLUS</span>
        </h1>

        <div style={{ textAlign: 'center', margin: '35px 0' }}>
          <h2>Choisissez votre abonnement</h2>
          <p>Une formule adaptée à vos besoins et à votre activité.</p>

          <div style={{
            display: 'inline-block',
            background: '#e1f5e8',
            color: '#14633c',
            padding: '10px 18px',
            borderRadius: 30,
            fontWeight: 700
          }}>
            14 jours d'essai gratuit
          </div>
        </div>

        {trialActive && (
          <div style={{
            background: '#e1f5e8',
            padding: 16,
            borderRadius: 10,
            marginBottom: 20
          }}>
            Votre essai Premium est actif jusqu'au{' '}
            {new Date(subscription.ends_at).toLocaleDateString('fr-FR')}.
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))',
          gap: 18
        }}>
          {plans.map(plan => (
            <article key={plan.id} style={{
              background: 'white',
              borderRadius: 15,
              padding: 22,
              border: plan.popular
                ? '2px solid #16a36a'
                : '1px solid #dce5df',
              boxShadow: '0 5px 18px #1231'
            }}>
              {plan.popular && (
                <p style={{ color: '#16834e', fontWeight: 700 }}>
                  LE PLUS POPULAIRE
                </p>
              )}

              <h2 style={{ color: '#124b36' }}>{plan.name}</h2>

              <div style={{ fontSize: 27, fontWeight: 800 }}>
                {plan.price} FCFA
              </div>

              <small>Par mois</small>
              <p>{plan.description}</p>

              <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
                {plan.features.map(feature => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <button
                disabled
                style={{
                  width: '100%',
                  padding: 13,
                  background: '#14543d',
                  color: 'white',
                  border: 0,
                  borderRadius: 8,
                  fontWeight: 700,
                  opacity: 0.65
                }}
              >
                Paiement bientôt disponible
              </button>
            </article>
          ))}
        </div>

        <p style={{
          textAlign: 'center',
          color: '#66736c',
          marginTop: 25
        }}>
          Orange Money et Moov Money seront disponibles après
          la connexion de notre partenaire de paiement.
        </p>
      </div>
    </main>
  )
}
