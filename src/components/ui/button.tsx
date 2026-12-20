import {cva, type VariantProps} from 'class-variance-authority';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
const buttonVariants=cva('button',{variants:{variant:{default:'button-default',outline:'button-outline'}},defaultVariants:{variant:'outline'}});
export function Button({className,variant,...props}:React.ComponentProps<'button'> & VariantProps<typeof buttonVariants>){return <button className={twMerge(clsx(buttonVariants({variant}),className))} {...props}/>}
