'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import './dashboard.css';

type AssetStatus = 'Stable' | 'Low Stock' | 'Critical';

interface AssetItem {
  id: number;
  name: string;
  category: 'Pharmaceuticals' | 'Hardware' | 'General';
  status: AssetStatus;
  stock: number;
}

const INITIAL_CATALOG: AssetItem[] = Array.from({ length: 500 }, (_, idx) => ({
  id: idx + 1,
  name: `Supply Asset #${idx + 1}`,
  category: idx % 2 === 0 ? 'Pharmaceuticals' : 'Hardware',
  status: idx % 7 === 0 ? 'Low Stock' : 'Stable',
  stock: 120 + ((idx * 13) % 250),
}));

export default function AccessibleCsrDashboard() {
  const [catalog, setCatalog] = useState<AssetItem[]>(INITIAL_CATALOG);
  const [feedItems, setFeedItems] = useState<string[]>([
    'System initialized in accessible CSR mode.',
  ]);
  const [openAccordions, setOpenAccordions] = useState<Set<string>>(
    () => new Set(['telemetry'])
  );

  // Multi-step wizard state
  const [step, setStep] = useState<1 | 2>(1);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('');
  const [formError, setFormError] = useState('');

  // Modal & focus restoration state
  const [selectedItem, setSelectedItem] = useState<AssetItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastTriggerRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const statusAnnouncement = useMemo(() => feedItems[0] ?? '', [feedItems]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedItem && !dialog.open) {
      dialog.showModal();
    } else if (!selectedItem && dialog.open) {
      dialog.close();
    }
  }, [selectedItem]);

  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step]);

  function handleAccordionToggle(key: string, event: React.SyntheticEvent<HTMLDetailsElement>) {
    const isOpen = event.currentTarget.open;
    setOpenAccordions((prev) => {
      const next = new Set(prev);
      if (isOpen) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  }

  function openAccordion(key: string) {
    setOpenAccordions((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }

  function handleInspect(item: AssetItem, triggerEl: HTMLAnchorElement) {
    lastTriggerRef.current = triggerEl;
    openAccordion('catalog');
    setSelectedItem(item);
  }

  function handleCloseModal() {
    setSelectedItem(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }

  function handleLogInjection() {
    const timestamp = new Date().toLocaleTimeString();
    setFeedItems((prev) => [
      `Manual telemetry log injected at ${timestamp}`,
      ...prev,
    ]);
  }

  function handleNextStep(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = itemName.trim();
    if (!trimmed) {
      setFormError('Please enter an item name before continuing to Step 2.');
      return;
    }
    setItemName(trimmed);
    setFormError('');
    setStep(2);
  }

  function handleFinalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category) {
      setFormError('Please select a category to complete submission.');
      return;
    }

    const newItem: AssetItem = {
      id: catalog.length + 1,
      name: itemName,
      category: category as AssetItem['category'],
      status: 'Stable',
      stock: 100,
    };

    const timestamp = new Date().toLocaleTimeString();
    setCatalog((prev) => [newItem, ...prev]);
    setFeedItems((prev) => [
      `Added "${newItem.name}" (${newItem.category}) at ${timestamp}`,
      ...prev,
    ]);
    setFormError('');
    setItemName('');
    setCategory('');
    setStep(1);
    openAccordion('catalog');
  }

  function handleResetForm() {
    setFormError('');
    setItemName('');
    setCategory('');
    setStep(1);
  }

  return (
    <main className="dashboard-container" aria-labelledby="dashboard-title">
      <header>
        <h1 id="dashboard-title">Supply Chain Operations Dashboard</h1>
        <p>Client-side rendered view configured for keyboard navigation, contrast, and screen readers.</p>
      </header>

      {/* Real-Time Log Injection Controls */}
      <details
        className="accordion-section"
        open={openAccordions.has('injection')}
        onToggle={(e) => handleAccordionToggle('injection', e)}
      >
        <summary className="accordion-header">
          Quick System Overview & Telemetry
        </summary>
        <div className="accordion-content">
          <p style={{ marginBottom: '12px', fontSize: '14px' }}>
            Trigger a new telemetry event and append it to the live stream.
          </p>
          <button type="button" onClick={handleLogInjection}>
            Simulate Real-time Log Injection
          </button>
        </div>
      </details>

      {/* Multi-Step Inventory Wizard */}
      <details
        className="accordion-section"
        open={openAccordions.has('wizard')}
        onToggle={(e) => handleAccordionToggle('wizard', e)}
      >
        <summary className="accordion-header">
          Inventory Intake Wizard (Multi-Step Form)
        </summary>
        <div className="accordion-content">
          {step === 1 ? (
            <form onSubmit={handleNextStep} noValidate>
              <h2 ref={stepHeadingRef} tabIndex={-1}>
                Step 1 of 2: Basic Information
              </h2>
              <div className="form-group">
                <label htmlFor="wizard-item-name">Item Name</label>
                <input
                  id="wizard-item-name"
                  type="text"
                  value={itemName}
                  onChange={(e) => {
                    setItemName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Enter item name..."
                  aria-required="true"
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? 'wizard-error' : undefined}
                />
                {formError && (
                  <p id="wizard-error" role="alert" style={{ color: 'var(--accent-text)', marginTop: '6px', fontSize: '14px' }}>
                    {formError}
                  </p>
                )}
              </div>
              <button type="submit">Next Step</button>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} noValidate>
              <h2 ref={stepHeadingRef} tabIndex={-1}>
                Step 2 of 2: Category &amp; Confirmation
              </h2>
              <p style={{ marginBottom: '12px', fontSize: '14px' }}>
                <strong>Asset Name:</strong> {itemName}
              </p>
              <div className="form-group">
                <label htmlFor="wizard-category">Category</label>
                <select
                  id="wizard-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (formError) setFormError('');
                  }}
                  aria-required="true"
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? 'wizard-error' : undefined}
                >
                  <option value="">Select Category</option>
                  <option value="Pharmaceuticals">Pharmaceuticals</option>
                  <option value="Hardware">Hardware</option>
                  <option value="General">General</option>
                </select>
                {formError && (
                  <p id="wizard-error" role="alert" style={{ color: 'var(--accent-text)', marginTop: '6px', fontSize: '14px' }}>
                    {formError}
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="submit">Complete Submission</button>
                <button type="button" onClick={() => setStep(1)}>
                  Previous Step
                </button>
                <button type="button" onClick={handleResetForm}>
                  Reset Form
                </button>
              </div>
            </form>
          )}
        </div>
      </details>


      {/* Live Telemetry & Activity Stream */}
      <details
        className="accordion-section"
        open={openAccordions.has('telemetry')}
        onToggle={(e) => handleAccordionToggle('telemetry', e)}
      >
        <summary className="accordion-header">
          Live Activity Stream ({feedItems.length} Server Logs)
        </summary>
        <div className="accordion-content">
          <div
            className="feed-container"
            role="log"
            aria-label="Live activity log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {feedItems.map((entry, index) => (
              <div key={`${entry}-${index}`} className="feed-item">
                {entry}
              </div>
            ))}
          </div>
        </div>
      </details>


      {/* Asset Catalog Table */}
      <details
        className="accordion-section"
        open={openAccordions.has('catalog')}
        onToggle={(e) => handleAccordionToggle('catalog', e)}
      >
        <summary className="accordion-header">
          Full Asset Catalog Table ({catalog.length} Items)
        </summary>
        <div className="table-wrapper" tabIndex={0} aria-label="Scrollable asset catalog table">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Asset Name</th>
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <th scope="col">Stock</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((row) => {
                const isSelected = selectedItem?.id === row.id;
                return (
                  <tr
                    key={row.id}
                    style={isSelected ? { background: 'var(--accent-bg)' } : undefined}
                  >
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.category}</td>
                    <td>{row.status}</td>
                    <td>{row.stock}</td>
                    <td>
                      <a
                        href={`#asset-${row.id}`}
                        className="inspect-btn"
                        aria-label={`Inspect ${row.name}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleInspect(row, e.currentTarget);
                        }}
                      >
                        Inspect
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      {/* Accessible Native Modal Dialog */}
      <dialog
        ref={dialogRef}
        className="native-dialog"
        aria-labelledby="dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          handleCloseModal();
        }}
      >
        {selectedItem && (
          <div>
            <h2 id="dialog-title">Asset Inspection Details</h2>
            <dl style={{ margin: '16px 0', display: 'grid', gap: '8px', fontSize: '14px' }}>
              <div>
                <dt style={{ fontWeight: 600, display: 'inline' }}>ID: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{selectedItem.id}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600, display: 'inline' }}>Name: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{selectedItem.name}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600, display: 'inline' }}>Category: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{selectedItem.category}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600, display: 'inline' }}>Status: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{selectedItem.status}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600, display: 'inline' }}>Current Stock Level: </dt>
                <dd style={{ display: 'inline', margin: 0 }}>{selectedItem.stock} units</dd>
              </div>
            </dl>
            <button type="button" onClick={handleCloseModal}>
              Close Window
            </button>
          </div>
        )}
      </dialog>

      {/* Visually hidden status summary for screen readers */}
      <span className="sr-only" aria-live="polite">
        {statusAnnouncement}
      </span>
    </main>
  );
}
