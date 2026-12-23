import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createProgress, type ProgressApi, type ProgressOptions } from './create-progress.js';

const ProgressContext = createContext<ProgressApi | undefined>(undefined);

export type ProgressRootProps = PartProps<'div'> & {
  value?: number | null | undefined;
  max?: number | undefined;
  getValueLabel?: ProgressOptions['getValueLabel'];
};

function Root(props: ProgressRootProps): Renderable {
  const [own, rest] = splitProps(props, ['value', 'max', 'getValueLabel', 'children']);
  const progress = createProgress({
    value: () => own.value,
    get max() {
      return own.max;
    },
    getValueLabel: own.getValueLabel,
  });
  return (
    <ProgressContext.Provider value={progress}>
      <Polymorphic tag="div" {...rest} {...progress.getRootProps()}>
        {own.children}
      </Polymorphic>
    </ProgressContext.Provider>
  );
}

function Indicator(props: PartProps<'div'>): Renderable {
  const progress = useContext(ProgressContext);
  if (!progress) throw new Error('@brishstack/primitives: Progress.Indicator must be used inside <Progress.Root>.');
  return <Polymorphic tag="div" {...props} {...progress.getIndicatorProps()} />;
}

/** A progress bar. Give `Root` an accessible name. */
export const Progress = { Root, Indicator };
