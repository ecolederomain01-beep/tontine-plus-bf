
import React, { useEffect, useState } from 'react'
import {
  LayoutDashboard, Users, Wallet, CalendarDays, Settings,
  Menu, Bell, PlusCircle, TrendingUp, CircleDollarSign,
  ArrowUpRight, ShieldCheck, ArrowLeft, Save, UserPlus, X,
  CheckCircle, Clock, Trash2
} from 'lucide-react'

const KEY = 'tontine-plus-groups-v1'
const CONTRIBUTIONS_KEY = 'tontine-plus-contributions-v1'
const SETTINGS_KEY = 'tontine-plus-settings-v1'

export default function App() {
  const [page, setPage] = useState('Tableau de bord')
  const [menuOpen, setMenuOpen] = useState(false)
  const [groups, setGroups] = useState([])
  const [contributions, setContributions] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [expandedGroup, setExpandedGroup] = useState(null)
  const [memberDraft, setMemberDraft] = useState('')

  const [settings, setSettings] = useState({
    managerName: '',
    phone: '',
    country: 'Burkina Faso',
    currency: 'FCFA',
    language: 'Français',
    reminders: true
  })

  const [contributionForm, setContributionForm] = useState({
    groupId: '',
    member: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'Déclarée',
    note: ''
  })

  const [form, setForm] = useState({
    name: '',
    type: 'rotative',
    amount: '',
    frequency: 'Mensuelle',
    members: '',
    startDate: '',
    objective: ''
  })

  useEffect(() => {
    try {
      const savedSettings = JSON.parse(
        localStorage.getItem(SETTINGS_KEY) || 'null'
      )
      if (savedSettings) {
        setSettings(current => ({ ...current, ...savedSettings }))
      }
    } catch {}

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
      setGroups(Array.isArray(saved)
        ? saved.map(g => ({ ...g, memberList: g.memberList || [] }))
        : [])
    } catch {
      setGroups([])
    }

    try {
      const savedContributions = JSON.parse(
        localStorage.getItem(CONTRIBUTIONS_KEY) || '[]'
      )
      setContributions(
        Array.isArray(savedContributions) ? savedContributions : []
      )
    } catch {
      setContributions([])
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

  const persistContributions = (updated) => {
    try {
      localStorage.setItem(
        CONTRIBUTIONS_KEY,
        JSON.stringify(updated)
      )
      setContributions(updated)
      return true
    } catch {
      setMessage('Impossible d’enregistrer les cotisations.')
      return false
    }
  }

  const saveSettings = (e) => {
    e.preventDefault()
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
      setMessage('Paramètres enregistrés sur cet appareil.')
    } catch {
      setMessage('Impossible d’enregistrer les paramètres.')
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
        name: '',
        type: 'rotative',
        amount: '',
        frequency: 'Mensuelle',
        members: '',
        startDate: '',
        objective: ''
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

  const saveContribution = (e) => {
    e.preventDefault()

    const group = groups.find(
      g => String(g.id) === String(contributionForm.groupId)
    )

    if (!group || !contributionForm.member ||
        Number(contributionForm.amount) <= 0 ||
        !contributionForm.date) {
      setMessage('Veuillez remplir tous les champs obligatoires.')
      return
    }

    const updated = [{
      id: Date.now(),
      groupId: group.id,
      groupName: group.name,
      member: contributionForm.member,
      amount: Number(contributionForm.amount),
      date: contributionForm.date,
      status: contributionForm.status,
      note: contributionForm.note.trim()
    }, ...contributions]

    if (persistContributions(updated)) {
      setContributionForm({
        groupId: '',
        member: '',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        status: 'Déclarée',
        note: ''
      })
      setMessage('Cotisation enregistrée avec succès.')
    }
  }

  const changeContributionStatus = (id, status) => {
    const updated = contributions.map(c =>
      c.id === id ? { ...c, status } : c
    )

    if (persistContributions(updated)) {
      setMessage('Statut de la cotisation mis à jour.')
    }
  }

  const deleteContribution = (id) => {
    if (!window.confirm('Supprimer cette cotisation ?')) return

    const updated = contributions.filter(c => c.id !== id)

    if (persistContributions(updated)) {
      setMessage('Cotisation supprimée.')
    }
  }

  const money = (amount) =>
    Number(amount || 0).toLocaleString('fr-FR') + ' FCFA'

  // CALENDRIER
  const getCalendarEvents = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const events = []

    groups.forEach(group => {
      if (!group.startDate) return

      const parts = group.startDate.split('-').map(Number)
      let date = new Date(parts[0], parts[1] - 1, parts[2])

      const advanceDate = (d) => {
        const next = new Date(d)

        if (group.frequency === 'Hebdomadaire') {
          next.setDate(next.getDate() + 7)
        } else if (group.frequency === 'Bihebdomadaire') {
          next.setDate(next.getDate() + 14)
        } else if (group.frequency === 'Trimestrielle') {
          next.setMonth(next.getMonth() + 3)
        } else {
          next.setMonth(next.getMonth() + 1)
        }

        return next
      }

      let safety = 0

      while (date < today && safety < 240) {
        date = advanceDate(date)
        safety++
      }

      for (let i = 0; i < 12; i++) {
        events.push({
          id: group.id + '-' + i,
          groupName: group.name,
          date: new Date(date),
          frequency: group.frequency,
          amount: group.amount
        })

        date = advanceDate(date)
      }
    })

    return events.sort((a, b) => a.date - b.date)
  }

  const calendarEvents = getCalendarEvents()

  const formatCalendarDate = (date) =>
    date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })

  const declaredTotal = contributions.reduce(
    (sum, c) => sum + Number(c.amount || 0), 0
  )

  const confirmedTotal = contributions
    .filter(c => c.status === 'Confirmée')
    .reduce((sum, c) => sum + Number(c.amount || 0), 0)

  const pendingCount = contributions.filter(
    c => c.status === 'Déclarée'
  ).length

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

          {/* TABLEAU DE BORD */}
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
                <strong>{money(declaredTotal)}</strong>
                <small>{pendingCount} en attente de confirmation</small>
              </div>
              <div className="stat-card">
                <TrendingUp />
                <span>Cotisations confirmées</span>
                <strong>{money(confirmedTotal)}</strong>
                <small>Montants marqués comme reçus</small>
              </div>
              <div className="stat-card">
                <CalendarDays />
                <span>Prochaines échéances</span>
                <strong>{calendarEvents.length}</strong>
                <small>Échéances prévisionnelles affichées</small>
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
                <p>Les cotisations déclarées ne sont pas considérées comme reçues tant qu'elles ne sont pas confirmées. Aucun paiement réel n'est effectué.</p>
              </div>
            </div>
          </>}

          {/* MES TONTINES */}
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
                      <strong>{money(group.amount)}</strong>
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

          {/* COTISATIONS */}
          {page === 'Cotisations' && <>
            <div className="welcome">
              <div>
                <span className="eyebrow">SUIVI FINANCIER</span>
                <h1>Cotisations</h1>
                <p>Enregistrez et suivez les contributions des membres.</p>
              </div>
            </div>

            {message && <div className="notice">{message}</div>}

            <div className="stats">
              <div className="stat-card">
                <CircleDollarSign />
                <span>Total déclaré</span>
                <strong>{money(declaredTotal)}</strong>
                <small>Toutes les cotisations enregistrées</small>
              </div>
              <div className="stat-card">
                <CheckCircle />
                <span>Total confirmé</span>
                <strong>{money(confirmedTotal)}</strong>
                <small>Montants vérifiés comme reçus</small>
              </div>
              <div className="stat-card">
                <Clock />
                <span>En attente</span>
                <strong>{pendingCount}</strong>
                <small>Cotisations à vérifier</small>
              </div>
            </div>

            <div className="form-panel">
              <h2>Enregistrer une cotisation</h2>

              {groups.length === 0 ? (
                <p>Créez d'abord une tontine et ajoutez des membres avant d'enregistrer une cotisation.</p>
              ) : (
                <form onSubmit={saveContribution}>
                  <label>Tontine *</label>
                  <select required
                    value={contributionForm.groupId}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      groupId: e.target.value,
                      member: ''
                    })}>
                    <option value="">Choisir une tontine</option>
                    {groups.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>

                  <label>Membre *</label>
                  <select required
                    value={contributionForm.member}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      member: e.target.value
                    })}>
                    <option value="">Choisir un membre</option>
                    {(groups.find(g => String(g.id) === String(contributionForm.groupId))?.memberList || []).map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>

                  <label>Montant versé ou déclaré (FCFA) *</label>
                  <input required type="number" min="1" step="1"
                    placeholder="Ex. 10000"
                    value={contributionForm.amount}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      amount: e.target.value
                    })} />

                  <label>Date de cotisation *</label>
                  <input required type="date"
                    value={contributionForm.date}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      date: e.target.value
                    })} />

                  <label>Statut de la cotisation *</label>
                  <select value={contributionForm.status}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      status: e.target.value
                    })}>
                    <option>Déclarée</option>
                    <option>Confirmée</option>
                  </select>

                  <label>Note ou référence (facultatif)</label>
                  <input maxLength="120"
                    placeholder="Ex. Référence du reçu"
                    value={contributionForm.note}
                    onChange={e => setContributionForm({
                      ...contributionForm,
                      note: e.target.value
                    })} />

                  <button className="primary-button submit-button" type="submit">
                    <Save size={18} /> Enregistrer la cotisation
                  </button>
                </form>
              )}
            </div>

            <div className="section-heading">
              <h2>Historique des cotisations</h2>
              <p>Consultez les déclarations et les confirmations.</p>
            </div>

            {contributions.length === 0 ? (
              <div className="empty-state">
                <div className="card-icon">💰</div>
                <h2>Aucune cotisation enregistrée</h2>
                <p>Les cotisations apparaîtront ici après leur enregistrement.</p>
              </div>
            ) : (
              <div className="group-list">
                {contributions.map(c => (
                  <article className="tontine-card" key={c.id}>
                    <h3>{c.member}</h3>
                    <p>{c.groupName}</p>
                    <p><strong>{money(c.amount)}</strong></p>
                    <p>Date : {c.date}</p>
                    {c.note && <p>Note : {c.note}</p>}

                    <p>
                      Statut : <strong>{c.status}</strong>
                    </p>

                    {c.status === 'Déclarée' ? (
                      <button className="primary-button" type="button"
                        onClick={() => changeContributionStatus(c.id, 'Confirmée')}>
                        <CheckCircle size={17} /> Confirmer la réception
                      </button>
                    ) : (
                      <button type="button"
                        onClick={() => changeContributionStatus(c.id, 'Déclarée')}>
                        <Clock size={17} /> Remettre en attente
                      </button>
                    )}

                    <button type="button"
                      onClick={() => deleteContribution(c.id)}
                      style={{marginLeft:10}}>
                      <Trash2 size={17} /> Supprimer
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>}

          {/* CALENDRIER */}
          {page === 'Calendrier' && <>
            <div className="welcome">
              <div>
                <span className="eyebrow">ORGANISATION DES ÉCHÉANCES</span>
                <h1>Calendrier des tontines</h1>
                <p>Consultez les prochaines dates de cotisation.</p>
              </div>
            </div>

            <div className="notice">
              <CalendarDays />
              <div>
                <strong>Votre programme de cotisations</strong>
                <p>Les dates sont calculées à partir de la date de début et de la fréquence de chaque tontine.</p>
              </div>
            </div>

            <div className="stats">
              <div className="stat-card">
                <CalendarDays />
                <span>Tontines programmées</span>
                <strong>{groups.filter(g => g.startDate).length}</strong>
                <small>Groupes avec une date de début</small>
              </div>
              <div className="stat-card">
                <Clock />
                <span>Échéances affichées</span>
                <strong>{calendarEvents.length}</strong>
                <small>12 dates par tontine</small>
              </div>
              <div className="stat-card">
                <CheckCircle />
                <span>Cotisations confirmées</span>
                <strong>{money(confirmedTotal)}</strong>
                <small>Montants enregistrés comme reçus</small>
              </div>
            </div>

            <div className="section-heading">
              <h2>Prochaines échéances</h2>
              <p>Dates prévisionnelles de cotisation pour chaque tontine.</p>
            </div>

            {calendarEvents.length === 0 ? (
              <div className="empty-state">
                <div className="card-icon">📅</div>
                <h2>Aucune échéance disponible</h2>
                <p>Créez une tontine avec une date de début pour afficher son calendrier.</p>
              </div>
            ) : (
              <div className="group-list">
                {calendarEvents.map(event => {
                  const matchingPayments = contributions.filter(c =>
                    c.groupName === event.groupName &&
                    c.date === event.date.toISOString().slice(0, 10) &&
                    c.status === 'Confirmée'
                  )

                  return (
                    <article className="tontine-card" key={event.id}>
                      <div className="card-icon">📅</div>
                      <h3>{event.groupName}</h3>
                      <p><strong>{formatCalendarDate(event.date)}</strong></p>
                      <p>Fréquence : {event.frequency}</p>
                      <p>Cotisation prévue par membre : <strong>{money(event.amount)}</strong></p>
                      <p>Confirmations enregistrées à cette date : {matchingPayments.length}</p>
                    </article>
                  )
                })}
              </div>
            )}
          </>}

          {/* PARAMETRES */}
          {page === 'Paramètres' && <>
            <div className="welcome">
              <div>
                <span className="eyebrow">CONFIGURATION DE VOTRE ESPACE</span>
                <h1>Paramètres</h1>
                <p>Personnalisez les informations et les préférences de TONTINE PLUS.</p>
              </div>
            </div>

            {message && <div className="notice">{message}</div>}

            <div className="form-panel">
              <h2>Informations du responsable</h2>

              <form onSubmit={saveSettings}>
                <label>Nom du responsable</label>
                <input
                  maxLength="80"
                  placeholder="Ex. Nom et prénom"
                  value={settings.managerName}
                  onChange={e => setSettings({
                    ...settings,
                    managerName: e.target.value
                  })}
                />

                <label>Numéro de téléphone</label>
                <input
                  type="tel"
                  maxLength="25"
                  placeholder="Ex. 70 00 00 00"
                  value={settings.phone}
                  onChange={e => setSettings({
                    ...settings,
                    phone: e.target.value
                  })}
                />

                <label>Pays</label>
                <select
                  value={settings.country}
                  onChange={e => setSettings({
                    ...settings,
                    country: e.target.value
                  })}
                >
                  <option>Burkina Faso</option>
                  <option>Côte d'Ivoire</option>
                  <option>Mali</option>
                  <option>Niger</option>
                  <option>Bénin</option>
                  <option>Togo</option>
                  <option>Sénégal</option>
                  <option>Ghana</option>
                  <option>Autre</option>
                </select>

                <label>Devise utilisée</label>
                <select
                  value={settings.currency}
                  onChange={e => setSettings({
                    ...settings,
                    currency: e.target.value
                  })}
                >
                  <option>FCFA</option>
                  <option>GHS</option>
                  <option>NGN</option>
                  <option>USD</option>
                  <option>EUR</option>
                </select>

                <label>Langue de l'application</label>
                <select
                  value={settings.language}
                  onChange={e => setSettings({
                    ...settings,
                    language: e.target.value
                  })}
                >
                  <option>Français</option>
                  <option>English</option>
                </select>

                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginTop: 18
                }}>
                  <input
                    type="checkbox"
                    checked={settings.reminders}
                    onChange={e => setSettings({
                      ...settings,
                      reminders: e.target.checked
                    })}
                  />
                  Activer la préférence de rappels
                </label>

                <p className="form-footnote">
                  Cette option enregistre votre préférence.
                  Les notifications automatiques ne sont pas encore activées.
                </p>

                <button className="primary-button submit-button" type="submit">
                  <Save size={18} /> Enregistrer les paramètres
                </button>
              </form>
            </div>

            <div className="notice">
              <ShieldCheck />
              <div>
                <strong>Stockage des paramètres</strong>
                <p>Ces informations sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées avec les autres utilisateurs.</p>
              </div>
            </div>
          </>}

          {/* AUTRES RUBRIQUES */}
          {page !== 'Tableau de bord' &&
            page !== 'Mes tontines' &&
            page !== 'Cotisations' &&
            page !== 'Calendrier' &&
            page !== 'Paramètres' && (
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
