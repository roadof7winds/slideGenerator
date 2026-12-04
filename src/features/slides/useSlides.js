import { useEffect, useMemo, useReducer } from 'react';
import { DEFAULT_TEXT } from '../../config/defaults';
import { joinBlocks, parseBlock, splitBlocks } from '../editor/parseSlides';
import { createMeta, reconcileMetas } from './reconcile';

const TEXT_KEY = 'sg:text';

function init() {
  let text = DEFAULT_TEXT;
  try {
    text = localStorage.getItem(TEXT_KEY) ?? DEFAULT_TEXT;
  } catch {
    // localStorage недоступен
  }
  const blocks = splitBlocks(text);
  return { text, blocks, metas: blocks.map(createMeta) };
}

function move(list, from, to) {
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function reducer(state, action) {
  switch (action.type) {
    case 'text': {
      const blocks = splitBlocks(action.text);
      return { text: action.text, blocks, metas: reconcileMetas(state.blocks, state.metas, blocks) };
    }
    case 'move': {
      const blocks = move(state.blocks, action.from, action.to);
      return { text: joinBlocks(blocks), blocks, metas: move(state.metas, action.from, action.to) };
    }
    case 'remove': {
      const keep = (_, i) => i !== action.index;
      const blocks = state.blocks.filter(keep);
      return { text: joinBlocks(blocks), blocks, metas: state.metas.filter(keep) };
    }
    case 'meta': {
      const metas = state.metas.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m));
      return { ...state, metas };
    }
    default:
      return state;
  }
}

export function useSlides() {
  const [state, dispatch] = useReducer(reducer, null, init);

  useEffect(() => {
    try {
      localStorage.setItem(TEXT_KEY, state.text);
    } catch {
      // не сохраняем
    }
  }, [state.text]);

  const slides = useMemo(
    () => state.blocks.map((raw, i) => ({ id: state.metas[i].id, block: parseBlock(raw), meta: state.metas[i] })),
    [state.blocks, state.metas],
  );

  const actions = useMemo(
    () => ({
      setText: (text) => dispatch({ type: 'text', text }),
      move: (from, to) => dispatch({ type: 'move', from, to }),
      remove: (index) => dispatch({ type: 'remove', index }),
      updateMeta: (id, patch) => dispatch({ type: 'meta', id, patch }),
    }),
    [],
  );

  return { text: state.text, slides, ...actions };
}
