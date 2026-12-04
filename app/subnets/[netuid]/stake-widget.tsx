"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Lock,
  RefreshCw,
  Settings,
  ShieldAlert,
  Terminal,
  Wallet,
} from "lucide-react";
import { SubnetAvatar } from "@/components/subnet-avatar";
import { TaoIcon } from "@/components/tao-icon";
import { type SubnetRow } from "../types";

const FINNEY_WS = "wss://entrypoint-finney.opentensor.ai:443";
const RAO_PER_TAO = 1_000_000_000;

const PUBLIC_VALIDATORS = [
  {
    name: "Taostats & Corcel",
    hotkey: "5Hddm3iBFD2GLT5ik7LZnT3XJUnRnN8PoeCFgGQgawUVKNm8",
  },
  {
    name: "Openτensor Foundation",
    hotkey: "5F4tQyWrhfGVcNhoqeiNsR6KjD4wMZ2kfhLj4oHYuyHbZAc3",
  },
  {
    name: "RoundTable21",
    hotkey: "5E2b2DcMd5W8MBhzTCFt63t2ZEN8RsRgL7oDd7BFYL9aMQux",
  },
];

type InjectedAccount = { address: string; name?: string };
type InjectedProvider = {
  enable: (originName: string) => Promise<{
    accounts: { get: () => Promise<InjectedAccount[]> };
    signer: unknown;
  }>;
};

const KNOWN_WALLETS = [
  {
    key: "bittensor-wallet",
    label: "Bittensor Wallet",
    installUrl: "https://bittensor.com/wallet",
  },
  { key: "talisman", label: "Talisman", installUrl: "https://talisman.xyz/" },
  {
    key: "subwallet-js",
    label: "SubWallet",
    installUrl: "https://www.subwallet.app/",
  },
  {
    key: "polkadot-js",
    label: "Polkadot.js",
    installUrl: "https://polkadot.js.org/extension/",
  },
];

function shortAddr(addr: string): string {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-6)}`;
}

export function StakeWidget({
  row,
  rank,
  rankTotal,
  initialAmount = "5",
  inDrawer = false,
}: {
  row: SubnetRow;
  rank?: number;
  /** Rows the rank was computed over, passed in with the rank. */
  rankTotal?: number;
  initialAmount?: string;
  inDrawer?: boolean;
}) {
  const [panelMode, setPanelMode] = useState<"stake" | "unstake" | "miners">(
    "stake",
  );
  const [amount, setAmount] = useState(initialAmount);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [validator, setValidator] = useState(PUBLIC_VALIDATORS[0].hotkey);
  const [customValidator, setCustomValidator] = useState("");
  const [useCustomVal, setUseCustomVal] = useState(false);

  const [detected, setDetected] = useState<{ key: string; label: string }[]>(
    [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<InjectedAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [signerRef, setSignerRef] = useState<unknown>(null);
  const [balanceTao, setBalanceTao] = useState<number | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const [riskAck, setRiskAck] = useState(false);
  const [txState, setTxState] = useState<
    | { phase: "idle" }
    | { phase: "pending"; msg: string }
    | { phase: "success"; msg: string }
    | { phase: "error"; msg: string }
  >({ phase: "idle" });

  const [cliOpen, setCliOpen] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [copiedReg, setCopiedReg] = useState(false);

  useEffect(() => {
    const scan = () => {
      const injected = (
        window as unknown as { injectedWeb3?: Record<string, InjectedProvider> }
      ).injectedWeb3;
      if (!injected) return;
      const found: { key: string; label: string }[] = [];
      for (const kw of KNOWN_WALLETS) {
        if (injected[kw.key]) found.push({ key: kw.key, label: kw.label });
      }
      for (const key of Object.keys(injected)) {
        if (!found.some((w) => w.key === key)) found.push({ key, label: key });
      }
      setDetected(found);
    };
    scan();
    const t = setTimeout(scan, 700);
    return () => clearTimeout(t);
  }, []);

  const fetchBalance = useCallback(async (addr: string) => {
    setBalanceLoading(true);
    try {
      const { ApiPromise, WsProvider } = await import("@polkadot/api");
      const provider = new WsProvider(FINNEY_WS, false);
      await provider.connect();
      const api = await ApiPromise.create({ provider });
      const info = (await api.query.system.account(addr)) as unknown as {
        data: { free: { toString(): string } };
      };
      setBalanceTao(Number(info.data.free.toString()) / RAO_PER_TAO);
      await api.disconnect();
    } catch {
      setBalanceTao(null);
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  const connectWallet = async (key: string, label: string) => {
    setConnecting(true);
    setTxState({ phase: "idle" });
    try {
      const injected = (
        window as unknown as { injectedWeb3?: Record<string, InjectedProvider> }
      ).injectedWeb3;
      const prov = injected?.[key];
      if (!prov) throw new Error(`${label} extension not detected.`);
      const enabled = await prov.enable("assay");
      const accs = await enabled.accounts.get();
      if (!accs.length)
        throw new Error(`No accounts authorized in ${label}.`);
      setConnectedWallet(label);
      setAccounts(accs);
      setSelectedAccount(accs[0].address);
      setSignerRef(enabled.signer);
      setPickerOpen(false);
      void fetchBalance(accs[0].address);
    } catch (err) {
      setTxState({
        phase: "error",
        msg: err instanceof Error ? err.message : "Wallet connection cancelled.",
      });
    } finally {
      setConnecting(false);
    }
  };

  const hasRepo = Boolean((row.github_repo ?? "").trim());
  const isHighRisk =
    row.stage === "held" ||
    row.stage === "void" ||
    !hasRepo ||
    (row.top1_share !== null && row.top1_share >= 0.5);

  const numericAmt = parseFloat(amount) || 0;
  const rate = row.alpha_price && row.alpha_price > 0 ? row.alpha_price : 0.01;
  const estOutput =
    panelMode === "stake"
      ? numericAmt / rate
      : numericAmt * rate;

  const activeHotkey = useCustomVal ? customValidator.trim() : validator;
  const activeValLabel = useMemo(() => {
    if (useCustomVal) return customValidator.trim() ? shortAddr(customValidator.trim()) : "Custom hotkey";
    return PUBLIC_VALIDATORS.find((v) => v.hotkey === validator)?.name ?? "Validator";
  }, [useCustomVal, customValidator, validator]);

  const btcliCmd =
    panelMode === "stake"
      ? `btcli stake add --netuid ${row.netuid} --amount ${amount || "5"}`
      : `btcli stake remove --netuid ${row.netuid} --amount ${amount || "5"}`;
  const regCmd = `btcli subnet register --netuid ${row.netuid}`;

  const submitExtrinsic = async () => {
    if (!selectedAccount || !signerRef) {
      setPickerOpen((v) => !v);
      return;
    }
    if (isHighRisk && !riskAck) {
      setTxState({
        phase: "error",
        msg: "Acknowledge the on-chain risk notice above before signing.",
      });
      return;
    }
    if (numericAmt <= 0) {
      setTxState({ phase: "error", msg: "Enter an amount greater than 0." });
      return;
    }
    if (!activeHotkey) {
      setTxState({ phase: "error", msg: "Provide a validator hotkey." });
      return;
    }

    setTxState({
      phase: "pending",
      msg: "Connecting to Finney RPC & awaiting wallet signature…",
    });
    try {
      const { ApiPromise, WsProvider } = await import("@polkadot/api");
      const provider = new WsProvider(FINNEY_WS, false);
      await provider.connect();
      const api = await ApiPromise.create({ provider });
      const rao = BigInt(Math.round(numericAmt * RAO_PER_TAO));
      const tx =
        panelMode === "stake"
          ? api.tx.subtensorModule.addStake(activeHotkey, row.netuid, rao)
          : api.tx.subtensorModule.removeStake(activeHotkey, row.netuid, rao);

      await new Promise<void>((resolve, reject) => {
        tx.signAndSend(
          selectedAccount,
          { signer: signerRef as never },
          (res) => {
            if (res.dispatchError) {
              reject(new Error(res.dispatchError.toString()));
            } else if (res.status.isInBlock || res.status.isFinalized) {
              setTxState({
                phase: "success",
                msg: `${panelMode === "stake" ? "Staked" : "Unstaked"} on SN${row.netuid} (block ${res.status.asInBlock?.toString().slice(0, 10) ?? "confirmed"}).`,
              });
              resolve();
            }
          },
        ).catch(reject);
      });
      await api.disconnect();
      void fetchBalance(selectedAccount);
    } catch (err) {
      setTxState({
        phase: "error",
        msg:
          err instanceof Error
            ? err.message
            : "Transaction rejected or failed.",
      });
    }
  };

  return (
    <aside className={`uni-stake ${inDrawer ? "in-drawer" : ""}`}>
      <div className="us-top">
        <div className="us-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            className="us-tab"
            data-on={panelMode === "stake"}
            onClick={() => setPanelMode("stake")}
          >
            Stake
          </button>
          <button
            type="button"
            role="tab"
            className="us-tab"
            data-on={panelMode === "unstake"}
            onClick={() => setPanelMode("unstake")}
          >
            Unstake
          </button>
          <button
            type="button"
            role="tab"
            className="us-tab"
            data-on={panelMode === "miners"}
            onClick={() => setPanelMode("miners")}
          >
            Miners
          </button>
        </div>

        <button
          type="button"
          className="us-gear"
          data-on={settingsOpen}
          onClick={() => setSettingsOpen((v) => !v)}
          aria-label="Validator delegate settings"
          title="Validator delegate"
        >
          <Settings size={17} strokeWidth={1.9} />
        </button>
      </div>

      {/* Delegate Settings Drawer */}
      {settingsOpen ? (
        <div className="us-settings">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label htmlFor={`del-${row.netuid}`}>Validator Delegate (Finney)</label>
            <button
              type="button"
              style={{
                border: 0,
                background: "transparent",
                color: "var(--accent-text)",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={() => setUseCustomVal((v) => !v)}
            >
              {useCustomVal ? "Use preset" : "Custom hotkey"}
            </button>
          </div>
          {useCustomVal ? (
            <input
              id={`del-${row.netuid}`}
              type="text"
              placeholder="5Hdd… SS58 validator hotkey"
              value={customValidator}
              onChange={(e) => setCustomValidator(e.target.value)}
            />
          ) : (
            <select
              id={`del-${row.netuid}`}
              value={validator}
              onChange={(e) => setValidator(e.target.value)}
            >
              {PUBLIC_VALIDATORS.map((v) => (
                <option key={v.hotkey} value={v.hotkey}>
                  {v.name} ({shortAddr(v.hotkey)})
                </option>
              ))}
            </select>
          )}
        </div>
      ) : null}

      {/* Connected Wallet Strip */}
      {selectedAccount ? (
        <div className="us-wallet-strip tabular">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            <Wallet size={14} strokeWidth={2} />
            {connectedWallet} · {shortAddr(selectedAccount)}
          </span>
          <button
            type="button"
            style={{
              border: 0,
              background: "transparent",
              color: "var(--ink-2)",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 12,
            }}
            onClick={() => void fetchBalance(selectedAccount)}
            title="Refresh Finney TAO balance"
          >
            <RefreshCw size={12} />
            {balanceLoading
              ? "…"
              : balanceTao !== null
                ? `${balanceTao.toFixed(3)} τ`
                : "Refresh"}
          </button>
        </div>
      ) : null}

      {/* Wallet Extension Picker */}
      {pickerOpen ? (
        <div className="us-wallet-list">
          {accounts.length > 1 ? (
            <select
              value={selectedAccount ?? ""}
              onChange={(e) => {
                setSelectedAccount(e.target.value);
                void fetchBalance(e.target.value);
              }}
              style={{
                height: 34,
                borderRadius: 10,
                border: "1px solid var(--hairline-strong)",
                background: "var(--bg-elevated)",
                color: "var(--ink-1)",
                padding: "0 10px",
              }}
            >
              {accounts.map((a) => (
                <option key={a.address} value={a.address}>
                  {a.name ? `${a.name} (${shortAddr(a.address)})` : shortAddr(a.address)}
                </option>
              ))}
            </select>
          ) : null}

          {detected.length > 0 ? (
            detected.map((w) => (
              <button
                key={w.key}
                type="button"
                className="us-wopt"
                disabled={connecting}
                onClick={() => void connectWallet(w.key, w.label)}
              >
                <span>{w.label}</span>
                <span style={{ fontSize: 11.5, color: "var(--pos-text)" }}>
                  Detected →
                </span>
              </button>
            ))
          ) : (
            <>
              <div style={{ fontSize: 12, color: "var(--ink-2)", padding: "2px 4px" }}>
                No Substrate wallet extension detected. Install one to sign
                directly on Finney:
              </div>
              {KNOWN_WALLETS.map((w) => (
                <a
                  key={w.key}
                  href={w.installUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="us-wopt"
                >
                  <span>{w.label}</span>
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </>
          )}
        </div>
      ) : null}

      {/* On-Chain Risk Notice for Held / Void / No-Repo / Concentrated Subnets */}
      {isHighRisk && panelMode !== "miners" ? (
        <div className="us-risk">
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <ShieldAlert size={16} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>On-chain Risk Notice:</strong>{" "}
              {[
                !hasRepo ? "No verified GitHub repo" : null,
                row.stage === "void" ? "0 paid miners (Void)" : null,
                row.stage === "held" ? "Single-UID monopoly (Held)" : null,
                row.top1_share !== null && row.top1_share >= 0.5 && row.stage !== "held"
                  ? `Top-1 captures ${Math.round(row.top1_share * 100)}%`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              .
            </span>
          </div>
          {selectedAccount ? (
            <label className="us-risk-ack">
              <input
                type="checkbox"
                checked={riskAck}
                onChange={(e) => setRiskAck(e.target.checked)}
              />
              <span>I have verified the chain structure &amp; accept risk</span>
            </label>
          ) : null}
        </div>
      ) : null}

      {/* STAKE / UNSTAKE MODE */}
      {panelMode !== "miners" ? (
        <>
          <div className="us-wells">
            <div className="us-well">
              <div className="us-well-lbl">
                <span>{panelMode === "stake" ? "Stake" : "Unstake"}</span>
                <span className="tabular">
                  Balance:{" "}
                  {balanceTao !== null ? `${balanceTao.toFixed(3)} TAO` : "— TAO"}
                </span>
              </div>
              <div className="us-well-row">
                <input
                  className="us-input tabular"
                  type="number"
                  min="0"
                  step="0.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-label="Amount"
                />
                <div className="us-tok">
                  {panelMode === "stake" ? (
                    <>
                      <span className="us-tok-dot tao">
                        <TaoIcon size={13} />
                      </span>
                      TAO
                    </>
                  ) : (
                    <>
                      <span className="us-tok-dot alpha">
                        <SubnetAvatar netuid={row.netuid} name={row.name} />
                      </span>
                      SN{row.netuid}
                    </>
                  )}
                </div>
              </div>
              <div className="us-well-sub">
                <span className="mono">
                  1 α ≈ {row.alpha_price ? row.alpha_price.toFixed(5) : "—"} τ
                </span>
                <div className="us-qchips">
                  {["1", "5", "10", "25"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className="us-qchip"
                      data-on={amount === v}
                      onClick={() => setAmount(v)}
                    >
                      {v}τ
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="us-flip"
              onClick={() =>
                setPanelMode((m) => (m === "stake" ? "unstake" : "stake"))
              }
              aria-label="Flip stake and unstake"
            >
              <ArrowDown size={16} strokeWidth={2.1} />
            </button>

            <div className="us-well">
              <div className="us-well-lbl">
                <span>
                  {panelMode === "stake"
                    ? "Receive (est.)"
                    : "Receive TAO (est.)"}
                </span>
                <span
                  style={{
                    color: "var(--pos-text)",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Lock size={12} strokeWidth={2.2} />
                  Non-custodial
                </span>
              </div>
              <div className="us-well-row">
                <div className="us-out tabular">
                  {row.alpha_price
                    ? estOutput.toFixed(panelMode === "stake" ? 2 : 3)
                    : "—"}
                </div>
                <div className="us-tok">
                  {panelMode === "stake" ? (
                    <>
                      <span className="us-tok-dot alpha">
                        <SubnetAvatar netuid={row.netuid} name={row.name} />
                      </span>
                      SN{row.netuid}
                    </>
                  ) : (
                    <>
                      <span className="us-tok-dot tao">
                        <TaoIcon size={13} />
                      </span>
                      TAO
                    </>
                  )}
                </div>
              </div>
              <div className="us-well-sub">
                <span>Direct Substrate wallet extrinsic</span>
                {rank ? (
                  <span className="mono">
                    Rank #{rank}/{rankTotal ?? "—"}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="us-cta"
            disabled={txState.phase === "pending" || connecting}
            onClick={() => void submitExtrinsic()}
          >
            {txState.phase === "pending" || connecting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : null}
            <span>
              {selectedAccount
                ? `${panelMode === "stake" ? "Sign & Stake" : "Sign & Unstake"} ${amount || "0"} ${panelMode === "stake" ? "τ" : "α"} on SN${row.netuid}`
                : `Connect Wallet to ${panelMode === "stake" ? "Stake" : "Unstake"}`}
            </span>
          </button>

          {txState.phase !== "idle" ? (
            <div
              className={`us-tx-msg ${txState.phase === "success" ? "ok" : txState.phase === "error" ? "err" : ""}`}
            >
              {txState.msg}
            </div>
          ) : null}

          <div className="us-meta-lines tabular">
            <div className="us-mline">
              <span>Delegate</span>
              <b>{activeValLabel}</b>
            </div>
            <div className="us-mline">
              <span>Miner Payout</span>
              <b>{(row.miner_tao ?? 0).toFixed(2)} τ / epoch</b>
            </div>
            <div className="us-mline">
              <span>Finney Extrinsic</span>
              <code>
                {panelMode === "stake"
                  ? "SubtensorModule.addStake"
                  : "SubtensorModule.removeStake"}
              </code>
            </div>
          </div>

          <div className="us-foot-links">
            <a
              href={`https://taostats.io/subnets/${row.netuid}/chart`}
              target="_blank"
              rel="noreferrer"
            >
              <span>Open on Taostats</span>
              <ArrowUpRight size={13} />
            </a>
            <button type="button" onClick={() => setCliOpen((v) => !v)}>
              <Terminal size={13} />
              <span>btcli fallback</span>
              <ChevronDown size={12} />
            </button>
          </div>

          {cliOpen ? (
            <div className="us-cli-box">
              <span>{btcliCmd}</span>
              <button
                type="button"
                className="as-cli-copy"
                onClick={() => {
                  navigator.clipboard?.writeText(btcliCmd).catch(() => {});
                  setCopiedCli(true);
                  setTimeout(() => setCopiedCli(false), 1600);
                }}
              >
                {copiedCli ? <Check size={12} /> : <Copy size={12} />}
                {copiedCli ? "Copied" : "Copy"}
              </button>
            </div>
          ) : null}
        </>
      ) : (
        /* MINERS REGISTRATION TAB */
        <div className="us-miner-box">
          <strong style={{ color: "var(--ink-1)", fontSize: 15 }}>
            Miner Registration on SN{row.netuid} ({row.name})
          </strong>
          <p style={{ margin: 0 }}>
            Current burn cost is{" "}
            <b>{row.burn_tao !== null ? row.burn_tao.toFixed(4) : "—"} τ</b>{" "}
            with{" "}
            <b>
              {(row.free_slots ?? 0) > 0
                ? `${row.free_slots} open slots`
                : "0 free slots (replaces lowest-incentive UID)"}
            </b>
            . Audit reward rules locally with <code>assay check</code> before
            committing GPU compute.
          </p>
          <div
            className="us-cli-box"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--hairline)",
            }}
          >
            <span>{regCmd}</span>
            <button
              type="button"
              className="as-cli-copy"
              onClick={() => {
                navigator.clipboard?.writeText(regCmd).catch(() => {});
                setCopiedReg(true);
                setTimeout(() => setCopiedReg(false), 1600);
              }}
            >
              {copiedReg ? <Check size={12} /> : <Copy size={12} />}
              {copiedReg ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
