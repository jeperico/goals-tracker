"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  addAreas,
  deleteArea,
  editArea,
  moveArea,
  setBig3Area,
} from "../areaActions";
import {
  areasMissing,
  big3Objectives,
  big3Pending,
  deletionImpact,
  groupAreas,
  knownGroups,
  nameTaken,
  parseAreaList,
} from "../areas";
import { AREA_META } from "../catalog";
import { focusAreas } from "../okr";
import type { LifeArea } from "../schema";
import { useOnboardingState } from "../store";
import { StepPage } from "./StepPage";

const inputClass =
  "w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-label placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none";

export function AreasStep() {
  const state = useOnboardingState();
  const list = state.lifeAreas.list;
  const groups = groupAreas(list);
  const groupsId = useId();

  return (
    <StepPage
      step="areas"
      title={<>As frentes da sua vida.</>}
      lede={
        <p>
          Áreas são as identidades que você quer evoluir em 2027 ("evolução como
          atleta", "como investidor", "como profissional"). Elas viram as tags
          dos seus objetivos e são independentes das áreas da Roda da Vida.
        </p>
      }
      missing={areasMissing(state)}
      nextHref="/onboarding/objetivos"
    >
      <AddAreas />

      {list.length > 0 && (
        <section className="flex flex-col gap-6" aria-label="Suas áreas">
          <datalist id={groupsId}>
            {knownGroups(list).map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          {groups.map(({ group, areas }) => (
            <div key={group || "__none"} className="flex flex-col gap-2">
              <h2 className="label text-ink-muted">
                {group || (groups.length > 1 ? "Sem grupo" : "Áreas")}
              </h2>
              <ul className="flex flex-col gap-2">
                {areas.map((area) => (
                  <AreaRow
                    key={area.id}
                    area={area}
                    index={list.indexOf(area)}
                    total={list.length}
                    groupsListId={groupsId}
                  />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <Big3Homes />
    </StepPage>
  );
}

function AddAreas() {
  const state = useOnboardingState();
  const list = state.lifeAreas.list;
  const id = useId();
  const [mode, setMode] = useState<"one" | "paste">(
    list.length ? "one" : "paste",
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [paste, setPaste] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const taken = name.trim() !== "" && nameTaken(list, name);
  const preview = parseAreaList(paste, list);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-raised p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-title font-semibold tracking-[-0.01em]">
          Adicionar áreas
        </h2>
        <div
          role="tablist"
          aria-label="Como adicionar"
          className="flex rounded-full border border-line bg-surface p-1 text-label"
        >
          {(
            [
              ["one", "Uma por vez"],
              ["paste", "Colar lista"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              onClick={() => setMode(value)}
              className={`rounded-full px-3 py-1.5 transition ${
                mode === value
                  ? "bg-ink text-surface"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "one" ? (
        <form
          className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim() || taken) return;
            addAreas([{ name, description }]);
            setName("");
            setDescription("");
          }}
        >
          <label className="sr-only" htmlFor={`${id}-name`}>
            Nome da área
          </label>
          <input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome (ex.: Esporte)"
            aria-invalid={taken}
            className={inputClass}
          />
          <label className="sr-only" htmlFor={`${id}-desc`}>
            Descrição
          </label>
          <input
            id={`${id}-desc`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição (ex.: Evolução como atleta amador)"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={!name.trim() || taken}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-raised px-5 font-semibold transition-colors enabled:hover:bg-high hover:bg-high disabled:cursor-not-allowed disabled:opacity-40"
          >
            Adicionar
          </button>
          {taken && (
            <p className="text-label text-cobalt-text sm:col-span-3">
              Já existe uma área com esse nome.
            </p>
          )}
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-paste`} className="text-label text-ink-muted">
            Uma área por linha, no formato <code>Nome</code> ou{" "}
            <code>Nome — descrição</code>.
          </label>
          <textarea
            id={`${id}-paste`}
            rows={5}
            value={paste}
            onChange={(e) => {
              setPaste(e.target.value);
              setMessage(null);
            }}
            placeholder={
              "Esporte — Evolução como atleta amador\nFinanças — Evolução como investidor\nCarreira"
            }
            className={`${inputClass} resize-y font-mono text-label leading-relaxed`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={preview.areas.length === 0}
              onClick={() => {
                addAreas(preview.areas);
                setMessage(
                  preview.duplicates.length
                    ? `${preview.areas.length} área(s) criada(s). Ignoradas por já existirem: ${preview.duplicates.join(", ")}.`
                    : `${preview.areas.length} área(s) criada(s).`,
                );
                setPaste("");
                setMode("one");
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-raised px-5 font-semibold transition-colors enabled:hover:bg-high hover:bg-high disabled:cursor-not-allowed disabled:opacity-40"
            >
              Criar {preview.areas.length || ""} área(s)
            </button>
            {preview.duplicates.length > 0 && (
              <span className="text-label text-cobalt-text">
                Repetidas, serão ignoradas: {preview.duplicates.join(", ")}
              </span>
            )}
          </div>
        </div>
      )}
      {message && (
        <p aria-live="polite" className="text-label text-cobalt-text">
          {message}
        </p>
      )}
    </section>
  );
}

function AreaRow({
  area,
  index,
  total,
  groupsListId,
}: {
  area: LifeArea;
  index: number;
  total: number;
  groupsListId: string;
}) {
  const state = useOnboardingState();
  const id = useId();
  const [nameDraft, setNameDraft] = useState(area.name);
  const [seenName, setSeenName] = useState(area.name);
  if (area.name !== seenName) {
    setSeenName(area.name);
    setNameDraft(area.name);
  }
  const duplicate = nameTaken(state.lifeAreas.list, nameDraft, area.id);
  const empty = !nameDraft.trim();

  function remove() {
    const impact = deletionImpact(state, area.id);
    const parts: string[] = [];
    if (impact.objectives) {
      parts.push(
        `${impact.objectives} objetivo(s) e ${impact.keyResults} KR(s) desta área também serão excluídos`,
      );
    }
    if (impact.big3)
      parts.push(`${impact.big3} objetivo(s) dos Big 3 vão ficar sem área`);
    const detail = parts.length ? `\n\n${parts.join(". ")}.` : "";
    if (window.confirm(`Excluir a área "${area.name}"?${detail}`)) {
      deleteArea(area.id);
    }
  }

  return (
    <li className="grid gap-2 rounded-2xl border border-line bg-raised p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_10rem_auto] sm:items-start sm:p-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-name`} className="sr-only">
          Nome
        </label>
        <input
          id={`${id}-name`}
          value={nameDraft}
          aria-invalid={duplicate || empty}
          onChange={(e) => setNameDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              setNameDraft(area.name);
              e.currentTarget.blur();
            }
          }}
          // Salva só ao sair do campo: um nome inválido volta ao anterior.
          onBlur={() => {
            const value = nameDraft.trim();
            if (value && !nameTaken(state.lifeAreas.list, value, area.id)) {
              if (value !== area.name) editArea(area.id, { name: value });
              setNameDraft(value);
            } else {
              setNameDraft(area.name);
            }
          }}
          placeholder="Nome"
          className={`${inputClass} font-medium`}
        />
        {duplicate && (
          <span className="text-label text-cobalt-text">
            Já existe uma área com esse nome.
          </span>
        )}
        {empty && (
          <span className="text-label text-cobalt-text">
            O nome não pode ficar vazio.
          </span>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-desc`} className="sr-only">
          Descrição
        </label>
        <input
          id={`${id}-desc`}
          value={area.description}
          onChange={(e) => editArea(area.id, { description: e.target.value })}
          placeholder="Descrição (opcional)"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-group`} className="sr-only">
          Grupo
        </label>
        <input
          id={`${id}-group`}
          list={groupsListId}
          value={area.group}
          onChange={(e) => editArea(area.id, { group: e.target.value })}
          placeholder="Grupo (opcional)"
          className={inputClass}
        />
      </div>
      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => moveArea(area.id, -1)}
          disabled={index === 0}
          aria-label={`Subir ${area.name}`}
          className="rounded-md px-2 py-1 text-ink-muted hover:text-ink disabled:opacity-25"
        >
          ▲
        </button>
        <button
          type="button"
          onClick={() => moveArea(area.id, 1)}
          disabled={index === total - 1}
          aria-label={`Descer ${area.name}`}
          className="rounded-md px-2 py-1 text-ink-muted hover:text-ink disabled:opacity-25"
        >
          ▼
        </button>
        <button
          type="button"
          onClick={remove}
          className="rounded-full px-3 py-1 text-label text-ink-muted hover:bg-cobalt-soft hover:text-ink"
        >
          Excluir
        </button>
      </div>
    </li>
  );
}

function Big3Homes() {
  const state = useOnboardingState();
  const objectives = big3Objectives(state);
  const pending = big3Pending(state);
  const focus = focusAreas(state);
  const list = state.lifeAreas.list;
  const id = useId();

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-night p-5 text-on-night sm:p-6 dark:ring-2 dark:ring-court-on-dark">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-title font-semibold tracking-[-0.01em]">
          Onde moram os Big 3?
        </h2>
        <p className="text-label text-night-muted">
          Cada objetivo dos Big 3 aparece, com ★, dentro da área que você
          escolher aqui.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {objectives.map((objective) => (
          <li
            key={objective.area}
            className="grid gap-2 rounded-2xl bg-night-raised p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-display text-title leading-none font-bold text-cobalt-on-night tabular-nums">
                {focus.indexOf(objective.area) + 1}
              </span>
              <div className="flex flex-col">
                <span className="text-label text-night-muted">
                  {AREA_META[objective.area].label}
                </span>
                <label
                  htmlFor={`${id}-${objective.area}`}
                  className="font-display text-body leading-snug"
                >
                  {objective.title}
                </label>
              </div>
            </div>
            <select
              id={`${id}-${objective.area}`}
              value={objective.areaId ?? ""}
              disabled={list.length === 0}
              onChange={(e) =>
                setBig3Area(objective.area, e.target.value || null)
              }
              className="rounded-lg border border-court-on-dark bg-night px-3 py-2 text-label text-on-night focus:border-cobalt focus:outline-none disabled:opacity-50"
            >
              <option value="">
                {list.length ? "Escolha a área…" : "Crie uma área primeiro"}
              </option>
              {list.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name || "(sem nome)"}
                </option>
              ))}
            </select>
          </li>
        ))}
        {pending.map((area) => (
          <li
            key={area}
            className="flex items-baseline gap-3 rounded-2xl border border-dashed border-court-on-dark p-4"
          >
            <span className="font-display text-title leading-none font-bold text-night-muted tabular-nums">
              {focus.indexOf(area) + 1}
            </span>
            <div className="flex flex-col">
              <span className="text-label text-night-muted">
                {AREA_META[area].label}
              </span>
              <span className="text-body">
                A completar no{" "}
                <Link
                  href="/onboarding/big3"
                  transitionTypes={["nav-back"]}
                  className="font-semibold text-cobalt-on-night underline decoration-court-on-dark underline-offset-4 hover:decoration-cobalt-on-night"
                >
                  Big 3
                </Link>
                . Quando tiver objetivo, você escolhe a área aqui.
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
