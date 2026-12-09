
import React, { useState } from 'react'
import {
  LayoutDashboard, Users, Wallet, CalendarDays,
  Settings, Menu, Bell, PlusCircle, TrendingUp,
  CircleDollarSign, ArrowUpRight, ShieldCheck
} from 'lucide-react'

export default function App() {
  const [page, setPage] = useState('Tableau de bord')
  const [menuOpen, setMenuOpen] = useState(false)

  const navigation = [
    { name: 'Tableau de bord', icon: LayoutDashboard },
    { name: 'Mes tontines', icon: Users },
    { name: 'Cotisations', icon: Wallet },
    { name: 'Calendrier', icon: CalendarDays },
    { name: 'Paramètres', icon: Settings }
  ]

  return (
    <div className="app">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="logo">TONTINE <span>PLUS</span></div>
        <p className="side-label">MENU PRINCIPAL</p>

        {navigation.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.name}
              className={page === item.name ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setPage(item.name)
                setMenuOpen(false)
              }}
            >
              <Icon size={19} />
              {item.name}
            </button>
          )
        })}

        <div className="sidebar-bottom">
          <ShieldCheck size={20} />
          <div>
            <strong>Espace sécurisé</strong>
            <small>Gestion de tontine</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu />
          </button>
          <div>
            <strong>{page}</strong>
            <small>Bienvenue sur TONTINE PLUS</small>
          </div>
          <button className="notification"><Bell /></button>
        </header>

        <section className="content">
          <div className="welcome">
            <div>
              <span className="eyebrow">VOTRE ESPACE DE GESTION</span>
              <h1>Bonjour et bienvenue !</h1>
              <p>Organisez votre épargne collective en toute simplicité.</p>
            </div>
            <button className="primary-button" onClick={() => setPage('Mes tontines')}>
              <PlusCircle size={18} /> Nouvelle tontine
            </button>
          </div>

          {page === 'Tableau de bord' ? (
            <>
              <div className="stats">
                <div className="stat-card">
                  <Users />
                  <span>Mes groupes</span>
                  <strong>0</strong>
                  <small>Groupes enregistrés</small>
                </div>
                <div className="stat-card">
                  <CircleDollarSign />
                  <span>Cotisations déclarées</span>
                  <strong>0 FCFA</strong>
                  <small>Total enregistré</small>
                </div>
                <div className="stat-card">
                  <TrendingUp />
                  <span>Épargne collective</span>
                  <strong>0 FCFA</strong>
                  <small>Montant déclaré</small>
                </div>
                <div className="stat-card">
                  <CalendarDays />
                  <span>Prochaines échéances</span>
                  <strong>0</strong>
                  <small>À venir</small>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>Choisissez votre tontine</h2>
                  <p>Commencez par le type d'épargne qui vous convient.</p>
                </div>
              </div>

              <div className="tontine-cards">
                <article className="tontine-card">
                  <div className="card-icon">🔄</div>
                  <h3>Tontine rotative</h3>
                  <p>Chaque membre cotise et reçoit la cagnotte à son tour selon un calendrier convenu.</p>
                  <button onClick={() => setPage('Mes tontines')}>
                    Découvrir <ArrowUpRight size={17} />
                  </button>
                </article>

                <article className="tontine-card">
                  <div className="card-icon">🎯</div>
                  <h3>Épargne collective</h3>
                  <p>Les membres épargnent ensemble pour atteindre un objectif commun.</p>
                  <button onClick={() => setPage('Mes tontines')}>
                    Découvrir <ArrowUpRight size={17} />
                  </button>
                </article>
              </div>

              <div className="notice">
                <ShieldCheck />
                <div>
                  <strong>Transparence et confiance</strong>
                  <p>Les montants affichés sont des exemples de suivi. Aucun paiement réel n'est effectué dans cette version de démonstration.</p>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="card-icon">📋</div>
              <h2>{page}</h2>
              <p>Cette rubrique sera activée dans la prochaine étape de développement.</p>
              <button className="primary-button" onClick={() => setPage('Tableau de bord')}>
                Retour au tableau de bord
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
