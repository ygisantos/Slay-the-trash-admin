import {
  Box,
  Chip,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Gem,
  Layers3,
  Lock,
  Package,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { ExportButton } from '../components/ExportButton';
import { InlineNotice } from '../components/InlineNotice';
import { PageHeader } from '../components/PageHeader';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/QueryStates';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { UserAvatar } from '../components/UserAvatar';
import { useCardCollections } from '../hooks/queries';
import { useChartTheme } from '../lib/chartColors';
import { formatNumber } from '../lib/dates';
import { exportFileName, exportWorkbook } from '../lib/excel';
import {
  aggregateCards,
  normalizeTrashType,
  summarizeCardCollections,
  type AggregatedCard,
} from '../services/analytics/cardAnalytics';
import type { CardCollection } from '../types/models';

const EMPTY_CARD_COLLECTIONS: CardCollection[] = [];

export function CardCollectionsPage() {
  const { data, error, isPending, refetch } = useCardCollections();
  const [selectedUsername, setSelectedUsername] = useState('');
  const [playerSearch, setPlayerSearch] = useState('');

  const collections = data?.items ?? EMPTY_CARD_COLLECTIONS;
  const summary = useMemo(
    () => summarizeCardCollections(collections),
    [collections],
  );
  const filteredCollections = useMemo(() => {
    const query = playerSearch.trim().toLowerCase();

    return collections.filter((collection) =>
      collection.username.toLowerCase().includes(query),
    );
  }, [collections, playerSearch]);
  const selectedCollection = useMemo(
    () =>
      collections.find((collection) => collection.username === selectedUsername) ??
      collections[0] ??
      null,
    [collections, selectedUsername],
  );
  const selectedCards = useMemo(
    () => aggregateCards(selectedCollection?.cards ?? []),
    [selectedCollection],
  );
  const disabledNames = useMemo(
    () =>
      new Set(
        (selectedCollection?.disabledCards ?? []).map((name) =>
          name.trim().toLowerCase(),
        ),
      ),
    [selectedCollection],
  );

  async function handleExport() {
    const cardRows = collections.flatMap((collection) => {
      const disabled = new Set(
        collection.disabledCards.map((name) => name.trim().toLowerCase()),
      );

      return aggregateCards(collection.cards).map((card) => [
        collection.username,
        card.cardName || 'Unnamed card',
        normalizeTrashType(card.trashType),
        card.rarityLabel,
        card.copies,
        disabled.has(card.cardName.trim().toLowerCase()) ? 'Yes' : 'No',
      ]);
    });

    await exportWorkbook(exportFileName('card-collections'), [
      {
        name: 'Players',
        headers: [
          'Player',
          'Card copies',
          'Unique cards',
          'Disabled cards',
          'Plastic scans',
          'Paper scans',
          'Food waste scans',
        ],
        rows: collections.map((collection) => [
          collection.username,
          collection.cards.length,
          aggregateCards(collection.cards).length,
          collection.disabledCards.length,
          collection.storedScanCounts.plastic,
          collection.storedScanCounts.paper,
          collection.storedScanCounts.foodWaste,
        ]),
        widths: [24, 14, 14, 16, 15, 14, 18],
      },
      {
        name: 'Cards',
        headers: [
          'Player',
          'Card',
          'Waste type',
          'Rarity',
          'Copies',
          'Disabled for battle',
        ],
        rows: cardRows,
        widths: [24, 32, 18, 12, 10, 20],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        title="Card collections"
        description="Card copies, rarity, disabled-card settings, and scan counts for each player."
        actions={
          <ExportButton
            onExport={handleExport}
            disabled={collections.length === 0}
          />
        }
      />

      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : null}

      {data?.truncated ? (
        <InlineNotice tone="warning">
          Some collections could not be loaded.
        </InlineNotice>
      ) : null}

      {isPending ? <LoadingState label="Loading card collections…" /> : null}

      {!isPending && collections.length === 0 && !error ? (
        <InlineNotice>No card collections were found.</InlineNotice>
      ) : null}

      {collections.length > 0 ? (
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            <StatCard
              label="Player collections"
              value={formatNumber(collections.length)}
              helper="Saved player collections"
              icon={<Layers3 size={17} />}
              accent="#1B3B2C"
            />
            <StatCard
              label="Card copies"
              value={formatNumber(summary.totalCopies)}
              helper="Includes duplicates"
              icon={<Package size={17} />}
              accent="#4A7893"
            />
            <StatCard
              label="Unique cards"
              value={formatNumber(summary.uniqueCardEntries)}
              helper="Distinct card variants"
              icon={<Gem size={17} />}
              accent="#BF8E35"
            />
            <StatCard
              label="Disabled cards"
              value={formatNumber(summary.disabledCards)}
              helper="Across all collections"
              icon={<Lock size={17} />}
              accent="#C15A46"
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                lg: '300px minmax(0, 1fr)',
              },
              gap: 1.5,
              alignItems: 'start',
            }}
          >
            <SectionCard
              title="Players"
              description={`${formatNumber(filteredCollections.length)} of ${formatNumber(collections.length)} collections shown.`}
            >
              <TextField
                size="small"
                value={playerSearch}
                placeholder="Search players"
                onChange={(event) => setPlayerSearch(event.target.value)}
                fullWidth
                sx={{ mb: 1.25 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={14} color="#94A39A" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <List disablePadding sx={{ maxHeight: { lg: 500 }, overflowY: 'auto' }}>
                {filteredCollections.map((collection) => {
                  const uniqueCount = aggregateCards(collection.cards).length;
                  const selected =
                    selectedCollection?.username === collection.username;

                  return (
                    <ListItem key={collection.id} disablePadding>
                      <ListItemButton
                        selected={selected}
                        onClick={() => setSelectedUsername(collection.username)}
                        sx={{
                          borderRadius: 1,
                          mb: 0.25,
                          px: 1,
                          py: 0.65,
                          border: '1px solid',
                          borderColor: selected
                            ? 'rgba(185, 230, 75, 0.65)'
                            : 'transparent',
                          '&.Mui-selected': {
                            bgcolor: 'rgba(185, 230, 75, 0.1)',
                          },
                          '&.Mui-selected:hover': {
                            bgcolor: 'rgba(185, 230, 75, 0.14)',
                          },
                        }}
                      >
                        <UserAvatar username={collection.username} size={28} />
                        <Box sx={{ flex: 1, minWidth: 0, ml: 1 }}>
                          <Typography
                            noWrap
                            sx={{ fontSize: '0.78125rem', fontWeight: 600 }}
                          >
                            {collection.username}
                          </Typography>
                          <Typography
                            noWrap
                            sx={{ display: 'block', fontSize: '0.6875rem', color: 'text.secondary' }}
                          >
                            {formatNumber(collection.cards.length)} copies ·{' '}
                            {formatNumber(uniqueCount)} unique
                          </Typography>
                        </Box>
                      </ListItemButton>
                    </ListItem>
                  );
                })}
                {filteredCollections.length === 0 ? (
                  <EmptyState
                    title="No players match"
                    description="Try a different player name."
                  />
                ) : null}
              </List>
            </SectionCard>

            {selectedCollection ? (
              <SectionCard
                title={`${selectedCollection.username} · collection`}
                description={`${formatNumber(selectedCollection.cards.length)} copies, ${formatNumber(selectedCards.length)} unique cards, ${formatNumber(selectedCollection.disabledCards.length)} disabled.`}
              >
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ flexWrap: 'wrap', rowGap: 0.75, mb: 1.5 }}
                >
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`Scans · plastic ${formatNumber(selectedCollection.storedScanCounts.plastic)}`}
                  />
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`paper ${formatNumber(selectedCollection.storedScanCounts.paper)}`}
                  />
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`food waste ${formatNumber(selectedCollection.storedScanCounts.foodWaste)}`}
                  />
                  {selectedCollection.disabledCards.length > 0 ? (
                    <Chip
                      size="small"
                      icon={<Lock size={12} />}
                      label={`${formatNumber(selectedCollection.disabledCards.length)} disabled`}
                      sx={{
                        color: 'error.main',
                        bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                        '& .MuiChip-icon': { color: 'error.main' },
                      }}
                    />
                  ) : null}
                </Stack>

                {selectedCollection.disabledCards.length > 0 ? (
                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{ flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}
                  >
                    {selectedCollection.disabledCards.map((cardName) => (
                      <Chip
                        key={cardName}
                        label={cardName}
                        size="small"
                        variant="outlined"
                        sx={{ color: 'text.secondary' }}
                      />
                    ))}
                  </Stack>
                ) : null}

                {selectedCards.length === 0 ? (
                  <EmptyState title="This player has no cards recorded." />
                ) : (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, minmax(0, 1fr))',
                        lg: 'repeat(3, minmax(0, 1fr))',
                      },
                      gap: 1,
                    }}
                  >
                    {selectedCards.map((card) => (
                      <CardTile
                        key={card.key}
                        card={card}
                        disabled={disabledNames.has(
                          card.cardName.trim().toLowerCase(),
                        )}
                      />
                    ))}
                  </Box>
                )}
              </SectionCard>
            ) : null}
          </Box>
        </Stack>
      ) : null}
    </>
  );
}

function CardTile({
  card,
  disabled,
}: {
  card: AggregatedCard;
  disabled: boolean;
}) {
  const chart = useChartTheme();
  const accent = chart.rarityColor(card.rarity);
  const typeLabel = normalizeTrashType(card.trashType);

  return (
    <Box
      sx={{
        p: 1.5,
        border: '1px solid',
        borderColor: alpha(accent, 0.26),
        borderLeft: `2px solid ${alpha(accent, 0.7)}`,
        borderRadius: 1,
        bgcolor: alpha(accent, 0.035),
        opacity: disabled ? 0.62 : 1,
        transition: 'border-color 140ms ease',
        '&:hover': {
          borderColor: alpha(accent, 0.52),
          borderLeftColor: accent,
        },
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Chip
          size="small"
          label={card.rarityLabel}
          sx={{
            color: accent,
            bgcolor: alpha(accent, 0.1),
            border: `1px solid ${alpha(accent, 0.2)}`,
          }}
        />
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          {disabled ? <Lock size={13} color="#94A39A" /> : null}
          {card.copies > 1 ? (
            <Chip size="small" label={`×${formatNumber(card.copies)}`} variant="outlined" />
          ) : null}
        </Stack>
      </Stack>
      <Typography
        sx={{ mt: 1.25, fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.3 }}
      >
        {card.cardName || 'Unnamed card'}
      </Typography>
      <Typography
        sx={{
          mt: 0.25,
          fontSize: '0.71875rem',
          color: 'text.secondary',
          textTransform: 'capitalize',
        }}
      >
        {typeLabel}
      </Typography>
      {disabled ? (
        <Typography sx={{ display: 'block', mt: 0.75, fontSize: '0.65625rem', color: 'text.secondary' }}>
          Disabled for battle
        </Typography>
      ) : null}
    </Box>
  );
}
