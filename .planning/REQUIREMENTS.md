# Requirements: ShambaSmart Mobile App

**Defined:** 2026-02-05
**Core Value:** Be the agricultural passport for every Kenyan farmer — a single app where farmers manage their identity, access storage and equipment, learn best practices, and connect with their community, even without internet connectivity.

## v1 Requirements

Requirements for native mobile app launch. Each maps to roadmap phases.

### Authentication

- [ ] **AUTH-01**: User can sign in with Google (one-tap)
- [ ] **AUTH-02**: User session persists across app restarts
- [ ] **AUTH-03**: User can log out
- [ ] **AUTH-04**: New user completes farmer profile setup (farm size, crops, livestock, location)
- [ ] **AUTH-05**: User can view digital farmer ID card with QR code
- [ ] **AUTH-06**: User sees profile completion progress indicator

### Facilities

- [ ] **FACI-01**: User can view facilities on interactive map
- [ ] **FACI-02**: User can filter facilities by type and sub-county
- [ ] **FACI-03**: User can view facilities in list view with search
- [ ] **FACI-04**: User can see real-time availability indicators
- [ ] **FACI-05**: User can view facility details with capacity info
- [ ] **FACI-06**: User can book facility with date selection
- [ ] **FACI-07**: User can view and manage booking history

### Assets

- [ ] **ASST-01**: User can browse assets by type (tractors, pumps, etc.)
- [ ] **ASST-02**: User can view asset details with availability
- [ ] **ASST-03**: User sees cooperative-based pricing (free for same coop)
- [ ] **ASST-04**: User can book asset with cost breakdown
- [ ] **ASST-05**: User can list own assets for sharing
- [ ] **ASST-06**: User can manage own asset listings

### Cooperatives

- [ ] **COOP-01**: User can browse and search cooperatives
- [ ] **COOP-02**: User can view cooperative details and members
- [ ] **COOP-03**: User can request to join a cooperative
- [ ] **COOP-04**: User can create a new cooperative
- [ ] **COOP-05**: Cooperative admin can manage members

### Learning

- [ ] **LRNG-01**: User can browse course catalog with categories
- [ ] **LRNG-02**: User can view course details and lessons
- [ ] **LRNG-03**: User can view lesson content (text, images, video)
- [ ] **LRNG-04**: User can track course progress
- [ ] **LRNG-05**: User can access courses offline
- [ ] **LRNG-06**: User can view earned certificates

### Intelligence

- [ ] **INTL-01**: User can view weather dashboard with current conditions
- [ ] **INTL-02**: User can view 7-day weather forecast
- [ ] **INTL-03**: User can complete soil survey questionnaire
- [ ] **INTL-04**: User can view soil analysis recommendations
- [ ] **INTL-05**: User receives weather alert notifications

### Advisory

- [ ] **ADVS-01**: User can browse extension officer directory
- [ ] **ADVS-02**: User can filter officers by sub-county
- [ ] **ADVS-03**: User can filter officers by specialization
- [ ] **ADVS-04**: User can view officer contact details
- [ ] **ADVS-05**: User can chat with AI for pest/crop advice

### Offline

- [ ] **OFFL-01**: App stores data in local SQLite database
- [ ] **OFFL-02**: App syncs data in background when online
- [ ] **OFFL-03**: User sees "last updated" freshness indicators
- [ ] **OFFL-04**: App works offline for all read operations

### Settings

- [ ] **SETT-01**: User can edit farmer profile
- [ ] **SETT-02**: User can toggle language (English/Swahili)
- [ ] **SETT-03**: User can view booking history
- [ ] **SETT-04**: User can view earned certificates

## v2 Requirements

Deferred to future releases. Tracked but not in current roadmap.

### Marketplace (v1.2)

- **MRKT-01**: User can browse input suppliers
- **MRKT-02**: User can place orders for inputs
- **MRKT-03**: User can track delivery

### Market Engine (v1.2)

- **MENG-01**: User can list produce for sale
- **MENG-02**: User can view buyer offers
- **MENG-03**: Cooperative can aggregate for collective selling

### Finance (v2.0)

- **FINC-01**: User has digital wallet
- **FINC-02**: User can apply for credit
- **FINC-03**: User can purchase insurance

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| iOS App Store | Android-first strategy, 95% Kenya market |
| Phone/SMS auth | Google Auth covers most users, simplify v1 |
| Image recognition | Complex ML, defer to v1.1 |
| M-PESA payments | Regulatory complexity, defer to v2.0 |
| n8n automation | Backend complexity, defer to v1.2 |
| Real-time chat | Complexity, AI chat sufficient for v1 |
| Voice commands | Complexity, defer to future |
| Multi-user device | Single user per device for v1 |

## Traceability

Which phases cover which requirements. Updated by create-roadmap.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | TBD | Pending |
| AUTH-02 | TBD | Pending |
| AUTH-03 | TBD | Pending |
| AUTH-04 | TBD | Pending |
| AUTH-05 | TBD | Pending |
| AUTH-06 | TBD | Pending |
| FACI-01 | TBD | Pending |
| FACI-02 | TBD | Pending |
| FACI-03 | TBD | Pending |
| FACI-04 | TBD | Pending |
| FACI-05 | TBD | Pending |
| FACI-06 | TBD | Pending |
| FACI-07 | TBD | Pending |
| ASST-01 | TBD | Pending |
| ASST-02 | TBD | Pending |
| ASST-03 | TBD | Pending |
| ASST-04 | TBD | Pending |
| ASST-05 | TBD | Pending |
| ASST-06 | TBD | Pending |
| COOP-01 | TBD | Pending |
| COOP-02 | TBD | Pending |
| COOP-03 | TBD | Pending |
| COOP-04 | TBD | Pending |
| COOP-05 | TBD | Pending |
| LRNG-01 | TBD | Pending |
| LRNG-02 | TBD | Pending |
| LRNG-03 | TBD | Pending |
| LRNG-04 | TBD | Pending |
| LRNG-05 | TBD | Pending |
| LRNG-06 | TBD | Pending |
| INTL-01 | TBD | Pending |
| INTL-02 | TBD | Pending |
| INTL-03 | TBD | Pending |
| INTL-04 | TBD | Pending |
| INTL-05 | TBD | Pending |
| ADVS-01 | TBD | Pending |
| ADVS-02 | TBD | Pending |
| ADVS-03 | TBD | Pending |
| ADVS-04 | TBD | Pending |
| ADVS-05 | TBD | Pending |
| OFFL-01 | TBD | Pending |
| OFFL-02 | TBD | Pending |
| OFFL-03 | TBD | Pending |
| OFFL-04 | TBD | Pending |
| SETT-01 | TBD | Pending |
| SETT-02 | TBD | Pending |
| SETT-03 | TBD | Pending |
| SETT-04 | TBD | Pending |

**Coverage:**
- v1 requirements: 44 total
- Mapped to phases: 0 (run /gsd:create-roadmap)
- Unmapped: 44

---

*Requirements defined: 2026-02-05*
*Last updated: 2026-02-05 after native rebuild pivot*
