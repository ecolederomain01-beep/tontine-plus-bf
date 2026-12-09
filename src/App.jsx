
import React, { useEffect, useState } from 'react'
import {
  LayoutDashboard, Users, Wallet, CalendarDays, Settings,
  Menu, Bell, PlusCircle, TrendingUp, CircleDollarSign,
  ArrowUpRight, ShieldCheck, ArrowLeft, Save, UserPlus, X
} from 'lucide-react'

const KEY = 'tontine-plus-groups-v1'

export default function App() {
  const [page, setPage] = useState('Tableau de bord')
  const [menuOpen, setMenuOpen] = useState(false)
  const [groups, setGroups] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [expandedGroup, setExpandedGroup] = useState(null)
  const [memberDraft, setMemberDraft] = useState('')

  const [form, setForm] = useState({
    name: '', type: 'rotative', amount: '',
    frequency: 'Mensuelle', members: '',
    startDate: '', objective: ''
  })

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
      setGroups(Array.isArray(saved)
        ? saved.map(g => ({ ...g, memberList: g.memberList || [] }))
        : [])
    } catch {
      setGroups([])
    }
  }, [])

  const persistGroups = (updated) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(updated))
      setGroups(updated)
      return true
    } catch {
      setMessage('Impossible d’enregistrer les données sur cet appareil.')
      return false
    }
  }

  const saveGroup = (e) => {
    e.preventDefault()

    if (!form.name.trim() ||
        Number(form.amount) <= 0 ||
        Number(form.members) < 2 ||
        Number(form.members) > 500 ||
        !form.startDate ||
        (form.type === 'collective' && !form.objective.trim())) {
      setMessage('Vérifiez les champs obligatoires.')
      return
    }

    const updated = [{
      ...form,
      id: Date.now(),
      amount: Number(form.amount),
      members: Number(form.members),
      memberList: []
    }, ...groups]

    if (persistGroups(updated)) {
      setForm({
        name: '', type: 'rotative', amount: '',
        frequency: 'Mensuelle', members: '',
        startDate: '', objective: ''
      })
      setShowForm(false)
      setMessage('Tontine enregistrée avec succès.')
    }
  }

  const addMember = (groupId) => {
    const name = memberDraft.trim()
    if (!name) return

    const group = groups.find(g => g.id === groupId)
    if (!group) return

    const list = group.memberList || []

    if (list.some(m => m.toLowerCase() === name.toLowerCase())) {
      setMessage('Ce membre est déjà inscrit.')
      return
    }

    if (list.length >= Number(group.members)) {
      setMessage('Le nombre maximum de membres est atteint.')
      return
    }

    const updated = groups.map(g =>
      g.id === groupId
        ? { ...g, memberList: [...list, name] }
        : g
    )

    if (persistGroups(updated)) {
      setMemberDraft('')
      setMessage('Membre ajouté avec succès.')
    }
  }

  const removeMember = (groupId, memberName) => {
    const updated = groups.map(g =>
      g.id === groupId
        ? {
            ...g,
            memberList: (g.memberList || []).filter(
              m => m !== memberName
            )
          }
        : g
    )

    if (persistGroups(updated)) {
      setMessage('Membre retiré de la liste.')
    }
  }

  const openForm = (type = 'rotative') => {
    setForm({ ...form, type })
    setPage('Mes tontines')
    setShowForm(true)
    setMessage('')
  }

  const nav = [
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

        {nav.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.name}
              className={page === item.name ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setPage(item.name)
                setShowForm(false)
                setMenuOpen(false)
                setMessage('')
              }}
            >
              <Icon size={19} /> {item.name}
            </button>
          )
        })}

        <div className="sidebar-bottom">
          <ShieldCheck size={20} />
          <div>
            <strong>Version de démonstration</strong>
            <small>Données sur cet appareil</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}>
            <Menu />
          </button>
          <div>
            <strong>{page}</strong>
            <small>Bienvenue sur TONTINE PLUS</small>
          </div>
          <button className="notification"><Bell /></button>
        </header>

        <section className="content">
          {page === 'Tableau de bord' && <>
            <div className="welcome">
              <div>
                <span className="eyebrow">VOTRE ESPACE DE GESTION</span>
                <h1>Bonjour et bienvenue !</h1>
                <p>Organisez votre épargne collective en toute simplicité.</p>
              </div>
              <button className="primary-button" onClick={() => openForm()}>
                <PlusCircle size={18} /> Nouvelle tontine
              </button>
            </div>

            <div className="stats">
              <div className="stat-card">
                <Users />
                <span>Mes groupes</span>
                <strong>{groups.length}</strong>
                <small>Groupes enregistrés sur cet appareil</small>
              </div>
              <div className="stat-card">
                <CircleDollarSign />
                <span>Cotisations déclarées</span>
                <strong>0 FCFA</strong>
                <small>Aucun paiement confirmé</small>
              </div>
              <div className="stat-card">
                <TrendingUp />
                <span>Épargne collective</span>
                <strong>0 FCFA</strong>
                <small>Contributions à enregistrer</small>
              </div>
              <div className="stat-card">
                <CalendarDays />
                <span>Prochaines échéances</span>
                <strong>0</strong>
                <small>Calendrier à configurer</small>
              </div>
            </div>

            <div className="section-heading">
              <h2>Choisissez votre tontine</h2>
              <p>Commencez par le type d'épargne qui vous convient.</p>
            </div>

            <div className="tontine-cards">
              <article className="tontine-card">
                <div className="card-icon">🔄</div>
                <h3>Tontine rotative</h3>
                <p>Chaque membre cotise et reçoit la cagnotte à son tour.</p>
                <button onClick={() => openForm('rotative')}>
                  Créer <ArrowUpRight size={17} />
                </button>
              </article>

              <article className="tontine-card">
                <div className="card-icon">🎯</div>
                <h3>Épargne collective</h3>
                <p>Les membres épargnent ensemble pour un objectif commun.</p>
                <button onClick={() => openForm('collective')}>
                  Créer <ArrowUpRight size={17} />
                </button>
              </article>
            </div>

            <div className="notice">
              <ShieldCheck />
              <div>
                <strong>Transparence et confiance</strong>
                <p>Cette version conserve les groupes dans le navigateur de cet appareil. Aucun paiement réel n'est effectué.</p>
              </div>
            </div>
          </>}

          {page === 'Mes tontines' && <>
            <div className="welcome">
              <div>
                <span className="eyebrow">VOS GROUPES</span>
                <h1>Mes tontines</h1>
                <p>Créez et consultez vos groupes d'épargne.</p>
              </div>
              {!showForm && (
                <button className="primary-button" onClick={() => openForm()}>
                  <PlusCircle size={18} /> Nouvelle tontine
                </button>
              )}
            </div>

            {message && <div className="notice">{message}</div>}

            {showForm ? (
              <div className="form-panel">
                <button className="back-button" type="button"
                  onClick={() => setShowForm(false)}>
                  <ArrowLeft size={17} /> Retour
                </button>

                <h2>Créer une tontine</h2>
                <p>Remplissez les informations de votre groupe.</p>

                <form onSubmit={saveGroup}>
                  <label>Type de tontine</label>
                  <div className="type-choice">
                    <button type="button"
                      className={form.type === 'rotative' ? 'type-option selected' : 'type-option'}
                      onClick={() => setForm({...form, type:'rotative'})}>
                      🔄 Rotative
                    </button>
                    <button type="button"
                      className={form.type === 'collective' ? 'type-option selected' : 'type-option'}
                      onClick={() => setForm({...form, type:'collective'})}>
                      🎯 Collective
                    </button>
                  </div>

                  <label>Nom de la tontine *</label>
                  <input required maxLength="60"
                    placeholder="Ex. Tontine des amis"
                    value={form.name}
                    onChange={e => setForm({...form, name:e.target.value})} />

                  <label>Cotisation par membre (FCFA) *</label>
                  <input required type="number" min="1" step="1"
                    placeholder="Ex. 10000"
                    value={form.amount}
                    onChange={e => setForm({...form, amount:e.target.value})} />

                  <label>Fréquence des cotisations *</label>
                  <select value={form.frequency}
                    onChange={e => setForm({...form, frequency:e.target.value})}>
                    <option>Hebdomadaire</option>
                    <option>Bihebdomadaire</option>
                    <option>Mensuelle</option>
                    <option>Trimestrielle</option>
                  </select>

                  <label>Nombre de membres prévu *</label>
                  <input required type="number" min="2" max="500"
                    placeholder="Ex. 10"
                    value={form.members}
                    onChange={e => setForm({...form, members:e.target.value})} />

                  <label>Date de début prévue *</label>
                  <input required type="date"
                    value={form.startDate}
                    onChange={e => setForm({...form, startDate:e.target.value})} />

                  {form.type === 'collective' && <>
                    <label>Objectif commun *</label>
                    <textarea required rows="3" maxLength="250"
                      placeholder="Ex. Épargner pour acheter du matériel"
                      value={form.objective}
                      onChange={e => setForm({...form, objective:e.target.value})} />
                  </>}

                  {message && <p className="form-error">{message}</p>}

                  <button className="primary-button submit-button" type="submit">
                    <Save size={18} /> Enregistrer la tontine
                  </button>
                </form>

                <p className="form-footnote">
                  Les données sont conservées sur cet appareil uniquement.
                  La synchronisation entre utilisateurs sera ajoutée ensuite.
                </p>
              </div>
            ) : groups.length === 0 ? (
              <div className="empty-state">
                <div className="card-icon">📋</div>
                <h2>Aucune tontine pour le moment</h2>
                <p>Créez votre premier groupe pour commencer.</p>
                <button className="primary-button" onClick={() => openForm()}>
                  <PlusCircle size={18} /> Créer ma première tontine
                </button>
              </div>
            ) : (
              <div className="group-list">
                {groups.map(group => (
                  <article className="tontine-card" key={group.id}>
                    <div className="card-icon">
                      {group.type === 'rotative' ? '🔄' : '🎯'}
                    </div>
                    <h3>{group.name}</h3>
                    <p>{group.type === 'rotative' ? 'Tontine rotative' : 'Épargne collective'} · {group.frequency}</p>
                    <p>
                      <strong>{Number(group.amount).toLocaleString('fr-FR')} FCFA</strong>
                      {' '}par membre · {(group.memberList || []).length}/{group.members} inscrits
                    </p>
                    <p>Début prévu : {group.startDate}</p>
                    {group.objective && <p>Objectif : {group.objective}</p>}

                    <button className="primary-button" type="button"
                      onClick={() => {
                        setExpandedGroup(expandedGroup === group.id ? null : group.id)
                        setMessage('')
                        setMemberDraft('')
                      }}>
                      <Users size={17} />
                      {expandedGroup === group.id ? 'Masquer les membres' : 'Gérer les membres'}
                    </button>

                    {expandedGroup === group.id && (
                      <div style={{marginTop:16}}>
                        <h3>Membres de {group.name}</h3>
                        <p>{(group.memberList || []).length} membre(s) inscrit(s) sur {group.members} prévus.</p>

                        <form onSubmit={e => {
                          e.preventDefault()
                          addMember(group.id)
                        }}>
                          <label>Nom du nouveau membre</label>
                          <input
                            value={memberDraft}
                            maxLength={80}
                            placeholder="Ex. Awa Traoré"
                            onChange={e => setMemberDraft(e.target.value)}
                          />
                          <button className="primary-button" type="submit"
                            disabled={!memberDraft.trim() || (group.memberList || []).length >= Number(group.members)}>
                            <UserPlus size={17} /> Ajouter
                          </button>
                        </form>

                        {(group.memberList || []).length === 0 ? (
                          <p>Aucun membre ajouté pour le moment.</p>
                        ) : (
                          <ul>
                            {group.memberList.map((name, i) => (
                              <li key={name + i}
                                style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10}}>
                                <span>{name}</span>
                                <button type="button"
                                  aria-label={'Retirer ' + name}
                                  onClick={() => removeMember(group.id, name)}>
                                  <X size={16} />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>}

          {page !== 'Tableau de bord' && page !== 'Mes tontines' && (
            <div className="empty-state">
              <div className="card-icon">📋</div>
              <h2>{page}</h2>
              <p>Cette rubrique sera développée dans la prochaine étape.</p>
              <button className="primary-button"
                onClick={() => setPage('Tableau de bord')}>
                Retour au tableau de bord
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
