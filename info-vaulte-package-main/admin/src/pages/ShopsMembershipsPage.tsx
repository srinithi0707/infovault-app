import React, { useCallback, useEffect, useState } from 'react';
import { Crown, Eye, RefreshCw, Search, Store } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { AdminMembershipRecord, AdminShopRecord } from '../types/admin';

export const ShopsMembershipsPage: React.FC = () => {
  const [shops, setShops] = useState<AdminShopRecord[]>([]);
  const [memberships, setMemberships] = useState<AdminMembershipRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [eliteOnly, setEliteOnly] = useState(false);

  const [selectedShop, setSelectedShop] = useState<AdminShopRecord | null>(null);
  const [editingMembershipId, setEditingMembershipId] = useState<string | null>(
    null
  );
  const [priceDraft, setPriceDraft] = useState('');
  const [limitDraft, setLimitDraft] = useState('');
  const [savingMembership, setSavingMembership] = useState(false);

  const [msOverview, setMsOverview] = useState<Awaited<
    ReturnType<typeof adminApi.getAdminMembershipSystemOverview>
  > | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planPriceDraft, setPlanPriceDraft] = useState('');
  const [planMaxPostsDraft, setPlanMaxPostsDraft] = useState('');
  const [planDaysDraft, setPlanDaysDraft] = useState('');

  const [psOverview, setPsOverview] = useState<Awaited<
    ReturnType<typeof adminApi.getAdminProfileSystemOverview>
  > | null>(null);
  const [editingDemoPriceId, setEditingDemoPriceId] = useState<string | null>(null);
  const [demoAmountDraft, setDemoAmountDraft] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [shopsRes, memRes, msRes, psRes] = await Promise.all([
        adminApi.getAdminShops({
          search: search.trim() || undefined,
          status: statusFilter,
          eliteOnly,
        }),
        adminApi.getAdminMemberships(),
        adminApi.getAdminMembershipSystemOverview().catch(() => null),
        adminApi.getAdminProfileSystemOverview().catch(() => null),
      ]);
      setShops(shopsRes.shops);
      setMemberships(memRes.memberships);
      setMsOverview(msRes);
      setPsOverview(psRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, eliteOnly]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (
    shopId: string,
    status: 'Active' | 'Pending' | 'Rejected' | 'Suspended'
  ) => {
    try {
      await adminApi.updateAdminShopStatus(shopId, status);
      await loadData();
      if (selectedShop?.id === shopId) {
        const detail = await adminApi.getAdminShopDetail(shopId);
        setSelectedShop(detail.shop);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleInspectShop = async (shopId: string) => {
    try {
      const res = await adminApi.getAdminShopDetail(shopId);
      setSelectedShop(res.shop);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to load shop detail');
    }
  };

  const startEditMembership = (m: AdminMembershipRecord) => {
    setEditingMembershipId(m.id);
    setPriceDraft(String(m.price));
    setLimitDraft(m.maxMediaUploads === null ? '' : String(m.maxMediaUploads));
  };

  const saveMembership = async (m: AdminMembershipRecord) => {
    setSavingMembership(true);
    try {
      const parsedPrice = Number(priceDraft);
      const parsedLimit =
        limitDraft.trim() === '' ? null : Number(limitDraft.trim());
      await adminApi.updateAdminMembership(m.id, {
        price: Number.isFinite(parsedPrice) ? parsedPrice : m.price,
        maxMediaUploads:
          parsedLimit === null || Number.isFinite(parsedLimit)
            ? parsedLimit
            : m.maxMediaUploads,
      });
      setEditingMembershipId(null);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update membership');
    } finally {
      setSavingMembership(false);
    }
  };

  const eliteCount = shops.filter((s) => s.isElite).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Shop Profiles</div>
          <div className="stat-value">{shops.length}</div>
          <div className="stat-sub">Registered shop listings</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">ELITE Shop Members</div>
          <div className="stat-value" style={{ color: '#D97706' }}>
            {eliteCount}
          </div>
          <div className="stat-sub">Unlimited portfolio access</div>
        </div>
      </div>

      {/* Membership Pricing & Upload Limits */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Membership Plans & Media Limits</h2>
            <p className="card-subtitle">
              Configure Normal vs ELITE Shop membership pricing and portfolio
              upload limits
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Tier</th>
                <th>Price (₹)</th>
                <th>Portfolio Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {memberships.map((m) => {
                const isEditing = editingMembershipId === m.id;
                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 700 }}>{m.name}</td>
                    <td>
                      {m.isElite ? (
                        <span
                          className="badge"
                          style={{
                            background: '#080808',
                            color: '#FBBF24',
                            border: '1px solid #FBBF24',
                          }}
                        >
                          <Crown size={12} style={{ marginRight: 4 }} />
                          ELITE
                        </span>
                      ) : (
                        <span className="badge badge-neutral">Normal</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          style={{ width: 90, padding: '4px 8px' }}
                        />
                      ) : (
                        `₹${m.price}`
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          placeholder="Blank = Unlimited"
                          value={limitDraft}
                          onChange={(e) => setLimitDraft(e.target.value)}
                          style={{ width: 130, padding: '4px 8px' }}
                        />
                      ) : m.maxMediaUploads === null ? (
                        'Unlimited'
                      ) : (
                        `${m.maxMediaUploads} files`
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn-primary"
                            disabled={savingMembership}
                            onClick={() => saveMembership(m)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setEditingMembershipId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => startEditMembership(m)}
                        >
                          Edit Limits
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shop Listings Management */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Store size={18} style={{ marginRight: 6 }} />
              Shop Profiles & Moderation
            </h2>
            <p className="card-subtitle">
              Approve, reject, suspend, and inspect customer shop profiles and
              portfolios
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={loadData}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: 11,
                color: '#6B7280',
              }}
            />
            <input
              type="text"
              placeholder="Search shop, owner, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 32 }}
              className="filter-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-input"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
            <option value="Rejected">Rejected</option>
          </select>

          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={eliteOnly}
              onChange={(e) => setEliteOnly(e.target.checked)}
            />
            <span style={{ fontSize: 13, fontWeight: 600 }}>ELITE Only</span>
          </label>
        </div>

        {error ? (
          <div style={{ color: '#DC2626', marginBottom: 12 }}>{error}</div>
        ) : null}

        {loading ? (
          <div style={{ padding: 24, color: '#6B7280' }}>Loading shops...</div>
        ) : shops.length === 0 ? (
          <div style={{ padding: 24, color: '#6B7280' }}>
            No shop profiles match your filters.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Owner</th>
                  <th>Membership</th>
                  <th>Location</th>
                  <th>Media</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{s.shopName}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {s.isPublished ? 'Published' : 'Draft'}
                      </div>
                    </td>
                    <td>
                      <div>{s.ownerName}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {s.ownerEmail}
                      </div>
                    </td>
                    <td>
                      {s.isElite ? (
                        <span
                          className="badge"
                          style={{
                            background: '#080808',
                            color: '#FBBF24',
                          }}
                        >
                          ELITE
                        </span>
                      ) : (
                        <span className="badge badge-neutral">
                          {s.membershipName}
                        </span>
                      )}
                    </td>
                    <td>
                      {[s.city, s.district].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td>
                      {s.mediaCount}
                      {s.maxMediaUploads !== null
                        ? ` / ${s.maxMediaUploads}`
                        : ' (∞)'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          s.status === 'Active'
                            ? 'badge-success'
                            : s.status === 'Pending'
                              ? 'badge-warning'
                              : 'badge-danger'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handleInspectShop(s.id)}
                        >
                          <Eye size={13} /> View
                        </button>
                        {s.status !== 'Active' ? (
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => handleStatusChange(s.id, 'Active')}
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                              handleStatusChange(s.id, 'Suspended')
                            }
                          >
                            Suspend
                          </button>
                        )}
                        {s.status !== 'Rejected' ? (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => handleStatusChange(s.id, 'Rejected')}
                          >
                            Reject
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspected Shop Modal / Drawer */}
      {selectedShop ? (
        <div className="card" style={{ border: '2px solid #FF6900' }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {selectedShop.shopName}{' '}
                {selectedShop.isElite ? '👑 ELITE' : ''}
              </h3>
              <p className="card-subtitle">
                Owner: {selectedShop.ownerName} ({selectedShop.ownerEmail}) •
                Status: {selectedShop.status}
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSelectedShop(null)}
            >
              Close
            </button>
          </div>
          <p style={{ marginBottom: 12, color: '#374151' }}>
            {selectedShop.description}
          </p>
          <div style={{ fontSize: 13, color: '#4B5563', marginBottom: 12 }}>
            Phone: {selectedShop.phoneNumber || '—'} | WhatsApp:{' '}
            {selectedShop.whatsappNumber || '—'} | Location:{' '}
            {[
              selectedShop.address,
              selectedShop.area,
              selectedShop.city,
              selectedShop.district,
            ]
              .filter(Boolean)
              .join(', ') || '—'}
          </div>

          <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
            Portfolio Media ({selectedShop.media?.length || 0})
          </h4>
          {selectedShop.media && selectedShop.media.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {selectedShop.media.map((m) => (
                <div
                  key={m.id}
                  style={{
                    width: 120,
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    overflow: 'hidden',
                    padding: 4,
                  }}
                >
                  {m.mediaType === 'image' ? (
                    <img
                      src={m.mediaUrl}
                      alt={m.caption || 'Shop media'}
                      style={{
                        width: '100%',
                        height: 84,
                        objectFit: 'cover',
                        borderRadius: 6,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        height: 84,
                        background: '#111827',
                        color: '#FFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    >
                      VIDEO
                    </div>
                  )}
                  <div style={{ fontSize: 11, marginTop: 4 }}>
                    {m.caption || m.mediaType}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: '#6B7280' }}>
              No portfolio items uploaded.
            </div>
          )}
        </div>
      ) : null}

      {/* StoreMate Membership, Pricing, E-Pages & Government Verification */}
      {msOverview ? (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 className="card-title">Membership & Pricing System Overview</h2>
          <p className="card-subtitle">
            Total Revenue: ₹{msOverview.stats.totalRevenue} • Active: {msOverview.stats.activeSubscriptions} • Expired: {msOverview.stats.expiredSubscriptions} • Basic: {msOverview.stats.basicCount} • Premium: {msOverview.stats.premiumCount} • Gov: {msOverview.stats.governmentCount} • Shops/Services: {msOverview.stats.shopServiceCount} • Career Hub: {msOverview.stats.careerHubCount} • Posts & Projects: {msOverview.stats.totalPostsAndProjects}
          </p>

          <h3 className="card-title" style={{ marginTop: 16 }}>Configurable Plans & Limits</h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Module / Tier</th>
                  <th>Price (₹)</th>
                  <th>Max Posts/Projects</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {msOverview.plans.map((p) => {
                  const isEd = editingPlanId === p.id;
                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700 }}>{p.name}</td>
                      <td>{p.module} ({p.tier})</td>
                      <td>
                        {isEd ? (
                          <input
                            type="number"
                            value={planPriceDraft}
                            onChange={(e) => setPlanPriceDraft(e.target.value)}
                            style={{ width: 80, padding: '4px 6px' }}
                          />
                        ) : (
                          `₹${p.priceInr}${p.upgradePriceInr ? ` (Upg ₹${p.upgradePriceInr})` : ''}`
                        )}
                      </td>
                      <td>
                        {isEd ? (
                          <input
                            type="number"
                            placeholder="Blank=Unlimited"
                            value={planMaxPostsDraft}
                            onChange={(e) => setPlanMaxPostsDraft(e.target.value)}
                            style={{ width: 95, padding: '4px 6px' }}
                          />
                        ) : p.maxPosts === null ? (
                          'Unlimited'
                        ) : (
                          p.maxPosts
                        )}
                      </td>
                      <td>
                        {isEd ? (
                          <input
                            type="number"
                            value={planDaysDraft}
                            onChange={(e) => setPlanDaysDraft(e.target.value)}
                            style={{ width: 70, padding: '4px 6px' }}
                          />
                        ) : (
                          `${p.validityDays}d`
                        )}
                      </td>
                      <td>{p.isActive ? 'Enabled' : 'Disabled'}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        {isEd ? (
                          <>
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={async () => {
                                await adminApi.updateAdminMembershipPlanConfig(p.id, {
                                  priceInr: Number(planPriceDraft) || p.priceInr,
                                  maxPosts: planMaxPostsDraft.trim() ? Number(planMaxPostsDraft) : null,
                                  validityDays: Number(planDaysDraft) || p.validityDays,
                                });
                                setEditingPlanId(null);
                                loadData();
                              }}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => setEditingPlanId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => {
                                setEditingPlanId(p.id);
                                setPlanPriceDraft(String(p.priceInr));
                                setPlanMaxPostsDraft(p.maxPosts === null ? '' : String(p.maxPosts));
                                setPlanDaysDraft(String(p.validityDays));
                              }}
                            >
                              Configure
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={async () => {
                                await adminApi.updateAdminMembershipPlanConfig(p.id, {
                                  isActive: !p.isActive,
                                });
                                loadData();
                              }}
                            >
                              {p.isActive ? 'Disable' : 'Enable'}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3 className="card-title" style={{ marginTop: 18 }}>
            Active & Expired Subscriptions ({msOverview.subscriptions.length})
          </h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Module</th>
                  <th>Tier</th>
                  <th>Status</th>
                  <th>Paid</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {msOverview.subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td>{s.userId}</td>
                    <td>{s.module}</td>
                    <td>{s.tier}</td>
                    <td>{s.status}</td>
                    <td>₹{s.amountPaidInr}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminSubscriptionTierOrStatus(s.id, {
                            tier: 'PREMIUM',
                            status: 'ACTIVE',
                            notes: 'Admin upgrade to Premium',
                          });
                          loadData();
                        }}
                      >
                        Upgrade
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminSubscriptionTierOrStatus(s.id, {
                            tier: 'BASIC',
                            notes: 'Admin downgrade to Basic',
                          });
                          loadData();
                        }}
                      >
                        Downgrade
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminSubscriptionTierOrStatus(s.id, {
                            status: s.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED',
                          });
                          loadData();
                        }}
                      >
                        {s.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="card-title" style={{ marginTop: 18 }}>
            E-Pages ({msOverview.ePages.length}) & Government Participants ({msOverview.govParticipants.length})
          </h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Department</th>
                  <th>Type / Slug</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {msOverview.ePages.map((ep) => (
                  <tr key={ep.id}>
                    <td style={{ fontWeight: 700 }}>{ep.title}</td>
                    <td>{ep.entityType} (/e/{ep.slug})</td>
                    <td>{ep.district}</td>
                    <td>{ep.approvalStatus}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.approveAdminEPage(ep.id, 'APPROVED');
                          loadData();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.approveAdminEPage(ep.id, 'REJECTED');
                          loadData();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {msOverview.govParticipants.map((g) => (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 700 }}>{g.departmentName} ({g.officeName})</td>
                    <td>GOVERNMENT</td>
                    <td>{g.district}</td>
                    <td>{g.verificationStatus}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.verifyAdminGovernmentParticipant(g.id, !g.isVerified);
                          loadData();
                        }}
                      >
                        {g.isVerified ? 'Unverify' : 'Verify Gov Account'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Profile System, Demo Pricing & Demo Payments */}
      {psOverview ? (
        <div className="card" style={{ marginTop: 20 }}>
          <h2 className="card-title">Profile Creation System & Demo Payments</h2>
          <p className="card-subtitle">
            Total Profiles by Category:{' '}
            {Object.entries(psOverview.byCategory)
              .map(([k, v]) => `${k}: ${v}`)
              .join(' • ') || 'None yet'}
          </p>

          <h3 className="card-title" style={{ marginTop: 14 }}>
            Configurable Demo Pricing ({psOverview.pricing.length})
          </h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Category</th>
                  <th>Demo Amount (₹)</th>
                  <th>Validity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {psOverview.pricing.map((pr) => {
                  const isEd = editingDemoPriceId === pr.id;
                  return (
                    <tr key={pr.id}>
                      <td style={{ fontWeight: 700 }}>{pr.planName}</td>
                      <td>{pr.category}</td>
                      <td>
                        {isEd ? (
                          <input
                            type="number"
                            value={demoAmountDraft}
                            onChange={(e) => setDemoAmountDraft(e.target.value)}
                            style={{ width: 90, padding: '4px 6px' }}
                          />
                        ) : (
                          `₹${pr.amountInr}`
                        )}
                      </td>
                      <td>{pr.validityDays} days</td>
                      <td>
                        {isEd ? (
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={async () => {
                              await adminApi.updateAdminDemoPricing(pr.id, {
                                amountInr: Number(demoAmountDraft) || pr.amountInr,
                              });
                              setEditingDemoPriceId(null);
                              loadData();
                            }}
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                              setEditingDemoPriceId(pr.id);
                              setDemoAmountDraft(String(pr.amountInr));
                            }}
                          >
                            Edit Amount
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3 className="card-title" style={{ marginTop: 18 }}>
            Submitted Profiles ({psOverview.profiles.length})
          </h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category / Plan</th>
                  <th>District</th>
                  <th>Payment</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {psOverview.profiles.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.title}</td>
                    <td>{p.category} • ₹{p.amountInr}</td>
                    <td>{p.district}</td>
                    <td>{p.paymentStatus}</td>
                    <td>{p.approvalStatus}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminProfileSystemProfile(p.id, {
                            approvalStatus: 'Approved',
                          });
                          loadData();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminProfileSystemProfile(p.id, {
                            approvalStatus: 'Rejected',
                          });
                          loadData();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="card-title" style={{ marginTop: 18 }}>
            Demo Payment Records ({psOverview.payments.length})
          </h3>
          <div className="table-wrap" style={{ marginTop: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Profile</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {psOverview.payments.map((dp) => (
                  <tr key={dp.id}>
                    <td style={{ fontWeight: 700 }}>{dp.transactionId}</td>
                    <td>{dp.profileName}</td>
                    <td>{dp.category}</td>
                    <td>₹{dp.amountInr}</td>
                    <td>{dp.paymentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};
