"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Terminal,
  Wallet,
} from "lucide-react";
import { fmt, type SubnetRow } from "../types";

const FINNEY_WS = "wss://entrypoint-finney.opentensor.ai:443";
const RAO_PER_TAO = 1_000_000_000;

// Public Finney mainnet validator hotkeys for convenient delegation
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

type InjectedAccount = {
  address: string;
  name?: string;
};

type InjectedProvider = {
  enable: (originName: string) => Promise<{
    accounts: { get: () => Promise<InjectedAccount[]> };
    signer: unknown;
  }>;
};

type DetectedWallet = {
  key: string;
  label: string;
};

const KNOWN_WALLETS: { key: string; label: string; installUrl: string }[] = [
  {
    key: "bittensor-wallet",
    label: "Bittensor Wallet",
    installUrl: "https://bittensor.com/wallet",
  },
  {
    key: "talisman",
    label: "Talisman",
    installUrl: "https://talisman.xyz/",
  },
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

export function StakeWidget({ row }: { row: SubnetRow }) {
  const [mode, setMode] = useState<"stake" | "unstake">("stake");
  const [amount, setAmount] = useState("5");
  const [validator, setValidator] = useState(PUBLIC_VALIDATORS[0].hotkey);
  const [customValidator, setCustomValidator] = useState("");
  const [useCustomVal, setUseCustomVal] = useState(false);

  const [detected, setDetected] = useState<DetectedWallet[]>([]);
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
    | { phase: "success"; msg: string; hash?: string }
    | { phase: "error"; msg: string }
  >({ phase: "idle" });

  const [cliOpen, setCliOpen] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  const hasRepo = Boolean((row.github_repo ?? "").trim());
  const isHighRisk =
    row.stage === "held" ||
    row.stage === "void" ||
    !hasRepo ||
    (row.top1_share !== null && row.top1_share >= 0.5);

  // Detect browser Substrate wallets on mount
  useEffect(() => {
    const detect = () => {
      const win = window as unknown as {
        injectedWeb3?: Record<string, InjectedProvider>;
      };
      const inj = win.injectedWeb3 ?? {};
      const found: DetectedWallet[] = [];
      for (const kw of KNOWN_WALLETS) {
        if (inj[kw.key]) {
          found.push({ key: kw.key, label: kw.label });
        }
      }
      // Include any other Substrate wallet extension injected
      for (const k of Object.keys(inj)) {
        if (!found.some((f) => f.key === k)) {
          found.push({ key: k, label: k });
        }
      }
      setDetected(found);
    };
    detect();
    const timer = setTimeout(detect, 500);
    return () => clearTimeout(timer);
  }, []);

  const fetchBalance = useCallback(async (address: string) => {
    setBalanceLoading(true);
    try {
      const { ApiPromise, WsProvider } = await import("@polkadot/api");
      const provider = new WsProvider(FINNEY_WS, false);
      await provider.connect();
      const api = await ApiPromise.create({ provider, noInitWarn: true });
      const info = (await api.query.system.account(address)) as unknown as {
        data?: { free?: { toString: () => string } };
      };
      const freeRaw = info?.data?.free?.toString() ?? "0";
      const freeTao = Number(BigInt(freeRaw)) / RAO_PER_TAO;
      setBalanceTao(Number.isFinite(freeTao) ? freeTao : 0);
      await api.disconnect();
    } catch {
      setBalanceTao(null);
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  const connectWallet = async (walletKey: string, label: string) => {
    setConnecting(true);
    setTxState({ phase: "idle" });
    try {
      const win = window as unknown as {
        injectedWeb3?: Record<string, InjectedProvider>;
      };
      const ext = win.injectedWeb3?.[walletKey];
      if (!ext) {
        throw new Error(`${label} extension not detected in this browser.`);
      }
      const injected = await ext.enable("as2ay");
      const accs = await injected.accounts.get();
      if (!accs.length) {
        throw new Error(`No accounts authorized in ${label}.`);
      }
      setConnectedWallet(label);
      setAccounts(accs);
      setSelectedAccount(accs[0].address);
      setSignerRef(injected.signer);
      setPickerOpen(false);
      void fetchBalance(accs[0].address);
    } catch (err) {
      setTxState({
        phase: "error",
        msg:
          err instanceof Error
            ? err.message
            : "Wallet connection was rejected.",
      });
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = () => {
    setConnectedWallet(null);
    setAccounts([]);
    setSelectedAccount(null);
    setSignerRef(null);
    setBalanceTao(null);
    setTxState({ phase: "idle" });
  };

  const numericAmount = useMemo(() => {
    const n = Number(amount);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [amount]);

  const estAlpha = useMemo(() => {
    if (!numericAmount || !row.alpha_price || row.alpha_price <= 0) return null;
    return numericAmount / row.alpha_price;
  }, [numericAmount, row.alpha_price]);

  const activeHotkey = useCustomVal ? customValidator.trim() : validator;

  const submitExtrinsic = async () => {
    if (!selectedAccount || !signerRef) {
      setPickerOpen(true);
      return;
    }
    if (numericAmount <= 0) {
      setTxState({ phase: "error", msg: "Enter a TAO amount greater than 0." });
      return;
    }
    if (!activeHotkey || activeHotkey.length < 40) {
      setTxState({
        phase: "error",
        msg: "Select or enter a valid Finney validator SS58 hotkey.",
      });
      return;
    }
    if (isHighRisk && !riskAck) {
      setTxState({
        phase: "error",
        msg: "Acknowledge the on-chain supply risk notice above before signing.",
      });
      return;
    }

    setTxState({ phase: "pending", msg: "Connecting to Finney RPC…" });
    try {
      const { ApiPromise, WsProvider } = await import("@polkadot/api");
      const provider = new WsProvider(FINNEY_WS, false);
      await provider.connect();
      const api = await ApiPromise.create({ provider, noInitWarn: true });

      const rao = BigInt(Math.round(numericAmount * RAO_PER_TAO));
      const txMod = api.tx.subtensorModule as Record<
        string,
        (...args: unknown[]) => {
          signAndSend: (
            addr: string,
            opts: { signer: unknown },
            cb: (res: {
              status: { isInBlock?: boolean; isFinalized?: boolean; asInBlock?: { toHex: () => string }; asFinalized?: { toHex: () => string } };
              dispatchError?: { toString: () => string };
            }) => void,
          ) => Promise<() => void>;
        }
      >;

      const method =
        mode === "stake" ? txMod?.addStake : txMod?.removeStake;
      if (!method) {
        await api.disconnect();
        throw new Error(
          `SubtensorModule.${mode === "stake" ? "addStake" : "removeStake"} call unavailable on RPC metadata.`,
        );
      }

      setTxState({
        phase: "pending",
        msg: `Sign ${mode === "stake" ? "addStake" : "removeStake"} in ${connectedWallet}…`,
      });

      const extrinsic = method(activeHotkey, row.netuid, rao);
      await new Promise<void>((resolve, reject) => {
        extrinsic
          .signAndSend(selectedAccount, { signer: signerRef }, (result) => {
            if (result.dispatchError) {
              reject(new Error(result.dispatchError.toString()));
              return;
            }
            if (result.status.isInBlock) {
              const hash = result.status.asInBlock?.toHex();
              setTxState({
                phase: "pending",
                msg: "Included in Finney block — finalizing…",
              });
              if (hash) {
                setTxState({
                  phase: "success",
                  msg: `${mode === "stake" ? "Staked" : "Unstaked"} ${numericAmount} τ on SN${row.netuid}`,
                  hash,
                });
              }
            }
            if (result.status.isFinalized) {
              const hash = result.status.asFinalized?.toHex();
              setTxState({
                phase: "success",
                msg: `Finalized on Finney · SN${row.netuid}`,
                hash,
              });
              resolve();
            }
          })
          .catch(reject);
      });

      await api.disconnect();
      void fetchBalance(selectedAccount);
    } catch (err) {
      setTxState({
        phase: "error",
        msg:
          err instanceof Error
            ? err.message
            : "Transaction cancelled or failed.",
      });
    }
  };

  const btcliCmd =
    mode === "stake"
      ? `btcli stake add --netuid ${row.netuid} --amount ${numericAmount || 1}`
      : `btcli stake remove --netuid ${row.netuid} --amount ${numericAmount || 1}`;

  const copyCli = async () => {
    try {
      await navigator.clipboard.writeText(btcliCmd);
    } catch {
      /* ignore */
    }
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 1600);
  };

  const applyPct = (pct: number) => {
    if (balanceTao === null || balanceTao <= 0) return;
    const usable = Math.max(0, balanceTao - 0.01);
    setAmount((usable * pct).toFixed(2));
  };

  return (
    <aside className="sd-stake" aria-label="Direct non-custodial staking">
      {/* Header & Stake / Unstake Toggle */}
      <div className="sd-st-head">
        <div className="sd-st-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "stake"}
            className="sd-st-tab"
            data-on={mode === "stake"}
            onClick={() => {
              setMode("stake");
              setTxState({ phase: "idle" });
            }}
          >
            Stake TAO
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "unstake"}
            className="sd-st-tab"
            data-on={mode === "unstake"}
            onClick={() => {
              setMode("unstake");
              setTxState({ phase: "idle" });
            }}
          >
            Unstake α
          </button>
        </div>

        <span className="sd-st-custody" title="Signed locally by your browser wallet">
          <Lock size={10} /> Non-custodial
        </span>
      </div>

      {/* Connected Wallet Bar OR Connect Picker */}
      {selectedAccount ? (
        <div className="sd-wal-bar">
          <div className="sd-wal-info">
            <span className="sd-wal-dot" aria-hidden />
            <div>
              <span className="sd-wal-name">{connectedWallet}</span>
              {accounts.length > 1 ? (
                <select
                  className="sd-wal-select"
                  value={selectedAccount}
                  onChange={(e) => {
                    setSelectedAccount(e.target.value);
                    void fetchBalance(e.target.value);
                  }}
                  aria-label="Select wallet account"
                >
                  {accounts.map((a) => (
                    <option key={a.address} value={a.address}>
                      {a.name ? `${a.name} · ` : ""}
                      {shortAddr(a.address)}
                    </option>
                  ))}
                </select>
              ) : (
                <code className="sd-wal-addr">
                  {shortAddr(selectedAccount)}
                </code>
              )}
            </div>
          </div>

          <div className="sd-wal-bal">
            <span>
              {balanceLoading
                ? "…"
                : balanceTao !== null
                  ? `${balanceTao.toFixed(3)} τ`
                  : "RPC —"}
            </span>
            <button
              type="button"
              className="sd-wal-act"
              onClick={() => void fetchBalance(selectedAccount)}
              title="Refresh Finney balance"
            >
              <RefreshCw size={11} />
            </button>
            <button
              type="button"
              className="sd-wal-disc"
              onClick={disconnect}
            >
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="sd-wal-connect">
          <button
            type="button"
            className="sd-wal-btn"
            onClick={() => setPickerOpen((o) => !o)}
            disabled={connecting}
          >
            {connecting ? (
              <Loader2 size={14} className="sd-spin" />
            ) : (
              <Wallet size={14} strokeWidth={2.2} />
            )}
            <span>
              {detected.length > 0
                ? `Connect Substrate Wallet (${detected.length} detected)`
                : "Connect Bittensor / Substrate Wallet"}
            </span>
            <ChevronDown size={13} />
          </button>

          {pickerOpen ? (
            <div className="sd-wal-list">
              {KNOWN_WALLETS.map((kw) => {
                const installed = detected.some((d) => d.key === kw.key);
                return installed ? (
                  <button
                    key={kw.key}
                    type="button"
                    className="sd-wal-opt installed"
                    onClick={() => void connectWallet(kw.key, kw.label)}
                  >
                    <span>{kw.label}</span>
                    <em>Detected · Connect</em>
                  </button>
                ) : (
                  <a
                    key={kw.key}
                    href={kw.installUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-wal-opt"
                  >
                    <span>{kw.label}</span>
                    <small>
                      Install <ExternalLink size={10} />
                    </small>
                  </a>
                );
              })}
            </div>
          ) : null}
        </div>
      )}

      {/* Amount Input + Clear Unit Presets */}
      <div className="sd-field">
        <div className="sd-field-top">
          <label htmlFor="sd-amount">
            {mode === "stake" ? "Amount to stake" : "Amount to unstake"}
          </label>
          {balanceTao !== null ? (
            <span className="sd-bal-hint">
              Available: <b>{balanceTao.toFixed(3)} τ</b>
            </span>
          ) : (
            <span className="sd-bal-hint">
              1 α ≈ {fmt.alpha(row.alpha_price)} τ
            </span>
          )}
        </div>

        <div className="sd-input-box">
          <input
            id="sd-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
          <span className="sd-unit">TAO</span>
        </div>

        <div className="sd-quick-amts">
          {["1", "5", "10", "25"].map((v) => (
            <button
              key={v}
              type="button"
              className="sd-qbtn"
              data-on={amount === v}
              onClick={() => setAmount(v)}
            >
              {v} τ
            </button>
          ))}
          {balanceTao !== null && balanceTao > 0 ? (
            <>
              <button
                type="button"
                className="sd-qbtn"
                onClick={() => applyPct(0.5)}
              >
                50%
              </button>
              <button
                type="button"
                className="sd-qbtn"
                onClick={() => applyPct(1)}
              >
                MAX
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Validator Delegate Selector */}
      <div className="sd-field">
        <div className="sd-field-top">
          <label htmlFor="sd-val">Validator delegate</label>
          <button
            type="button"
            className="sd-link-sm"
            onClick={() => setUseCustomVal((v) => !v)}
          >
            {useCustomVal ? "Use preset" : "Custom hotkey"}
          </button>
        </div>

        {useCustomVal ? (
          <input
            id="sd-val"
            type="text"
            className="sd-val-input"
            value={customValidator}
            onChange={(e) => setCustomValidator(e.target.value)}
            placeholder="5Hddm3… (SS58 validator hotkey)"
          />
        ) : (
          <select
            id="sd-val"
            className="sd-val-select"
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

      {/* Live Conversion & On-Chain Telemetry Summary */}
      <div className="sd-quote">
        <div className="sd-q-row">
          <span>Estimated Subnet Alpha</span>
          <strong className="green">
            {estAlpha !== null ? `${estAlpha.toFixed(2)} α` : "—"}
          </strong>
        </div>
        <div className="sd-q-row">
          <span>Subnet miner payout</span>
          <b>{fmt.tao(row.miner_tao)} τ / epoch</b>
        </div>
        <div className="sd-q-row">
          <span>Active supply breadth</span>
          <span>
            {fmt.int(row.paid_miners)} paid · {row.validators ?? 0} val
          </span>
        </div>
        <div className="sd-q-row">
          <span>Chain extrinsic</span>
          <code>
            SubtensorModule.{mode === "stake" ? "addStake" : "removeStake"}
          </code>
        </div>
      </div>

      {/* Mandatory On-Chain Supply Risk Warning for Held / Void / No-Repo */}
      {isHighRisk ? (
        <label className="sd-risk-ack">
          <input
            type="checkbox"
            checked={riskAck}
            onChange={(e) => setRiskAck(e.target.checked)}
          />
          <span>
            <ShieldAlert size={13} className="ic" />
            <b>Supply risk notice:</b>{" "}
            {row.stage === "held"
              ? "Single-UID monopoly (1 paid miner)."
              : row.stage === "void"
                ? "Zero miners paid this epoch."
                : !hasRepo
                  ? "No official GitHub repo published on-chain."
                  : `Top-1 miner holds ${Math.round((row.top1_share ?? 0) * 100)}% of emission.`}{" "}
            I understand and want to proceed.
          </span>
        </label>
      ) : null}

      {/* Primary Action Button */}
      <button
        type="button"
        className="sd-submit-btn"
        disabled={txState.phase === "pending"}
        onClick={() => void submitExtrinsic()}
      >
        {txState.phase === "pending" ? (
          <>
            <Loader2 size={14} className="sd-spin" />
            <span>{txState.msg}</span>
          </>
        ) : selectedAccount ? (
          <>
            <Wallet size={14} strokeWidth={2.2} />
            <span>
              {mode === "stake" ? "Sign & Stake" : "Sign & Unstake"}{" "}
              {numericAmount || 0} τ on SN{row.netuid}
            </span>
          </>
        ) : (
          <>
            <Wallet size={14} strokeWidth={2.2} />
            <span>Connect Wallet to Stake SN{row.netuid}</span>
          </>
        )}
      </button>

      {/* Transaction Feedback */}
      {txState.phase === "error" ? (
        <div className="sd-tx-msg err">
          <AlertTriangle size={13} />
          <span>{txState.msg}</span>
        </div>
      ) : null}

      {txState.phase === "success" ? (
        <div className="sd-tx-msg ok">
          <Check size={13} />
          <span>{txState.msg}</span>
          {txState.hash ? (
            <a
              href={`https://taostats.io/block/${txState.hash}`}
              target="_blank"
              rel="noreferrer"
            >
              Explorer <ArrowUpRight size={11} />
            </a>
          ) : null}
        </div>
      ) : null}

      {/* Seamless Fallbacks: Taostats Web App & Collapsible btcli */}
      <div className="sd-fallbacks">
        <a
          href={`https://taostats.io/subnets/${row.netuid}/chart`}
          target="_blank"
          rel="noreferrer"
          className="sd-fb-link"
        >
          <span>Open on Taostats</span>
          <ArrowUpRight size={12} />
        </a>

        <button
          type="button"
          className="sd-fb-btn"
          onClick={() => setCliOpen((o) => !o)}
          aria-expanded={cliOpen}
        >
          <Terminal size={12} />
          <span>btcli fallback</span>
          <ChevronDown size={11} />
        </button>
      </div>

      {cliOpen ? (
        <div className="sd-cli-box">
          <code>{btcliCmd}</code>
          <button type="button" onClick={copyCli} aria-label="Copy btcli">
            {copiedCli ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>
      ) : null}
    </aside>
  );
}
