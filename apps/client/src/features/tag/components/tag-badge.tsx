import { Badge, BadgeProps } from '@mantine/core';
import { Tag } from '../types/tag.types';

interface TagBadgeProps extends Omit<BadgeProps, 'children'> {
  tag: Tag;
  onRemove?: () => void;
}

export function TagBadge({ tag, onRemove, ...props }: TagBadgeProps) {
  return (
    <Badge
      color={tag.color || 'gray'}
      variant="light"
      size="sm"
      style={{
        cursor: onRemove ? 'pointer' : 'default',
      }}
      {...props}
    >
      {tag.name}
    </Badge>
  );
}
