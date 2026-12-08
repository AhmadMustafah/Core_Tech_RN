import loadingReducer, {
  beginRequest,
  endRequest,
  resetRequests,
  selectIsAppLoading,
} from '@/redux/slices/loadingSlice';

describe('loadingSlice', () => {
  it('tracks overlapping requests without going negative', () => {
    let state = loadingReducer(undefined, { type: 'init' });
    expect(selectIsAppLoading({ loading: state })).toBe(false);

    state = loadingReducer(state, beginRequest());
    state = loadingReducer(state, beginRequest());
    expect(state.pending).toBe(2);
    expect(selectIsAppLoading({ loading: state })).toBe(true);

    state = loadingReducer(state, endRequest());
    expect(selectIsAppLoading({ loading: state })).toBe(true);

    state = loadingReducer(state, endRequest());
    state = loadingReducer(state, endRequest());
    expect(state.pending).toBe(0);
    expect(selectIsAppLoading({ loading: state })).toBe(false);
  });

  it('resets the pending counter', () => {
    let state = loadingReducer(undefined, beginRequest());
    state = loadingReducer(state, resetRequests());
    expect(state.pending).toBe(0);
  });
});
