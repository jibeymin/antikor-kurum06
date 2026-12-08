package com.antikor.kurum06.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.AsyncImage
import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.viewmodel.KurumViewModel

@Composable
fun KurumScreen(viewModel: KurumViewModel = viewModel()) {
    val state by viewModel.uiState.collectAsState()
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF00082D))
            .padding(16.dp)
    ) {
        OutlinedTextField(
            value = state.searchQuery,
            onValueChange = viewModel::onSearchQueryChange,
            placeholder = {
                Text(
                    text = "Kurum veya ilçe ara (Çankaya, TÜBİTAK)...",
                    color = Color(0xFF98A5C2)
                )
            },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(12.dp))

        when {
            state.isLoading -> {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Color(0xFFF2F4FF))
                }
            }
            state.errorMessage != null -> {
                Text(text = "Hata: ${state.errorMessage}", color = Color(0xFFF2F4FF))
            }
            else -> {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(state.kurumlar, key = { it.id }) { kurum ->
                        KurumItemCard(
                            kurum = kurum,
                            onOpenMap = {
                                val loc = kurum.location
                                val uri = if (loc.lat != null && loc.lng != null) {
                                    Uri.parse(
                                        "geo:${loc.lat},${loc.lng}?q=${loc.lat},${loc.lng}(${Uri.encode(kurum.name)})"
                                    )
                                } else {
                                    Uri.parse(loc.googleMapsUrl)
                                }
                                context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun KurumItemCard(kurum: Kurum, onOpenMap: () -> Unit) {
    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF0D1C4D)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (!kurum.logoUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = kurum.logoUrl,
                        contentDescription = kurum.name,
                        modifier = Modifier.size(48.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                }

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = kurum.name,
                        color = Color(0xFFF2F4FF),
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "${kurum.category} • ${kurum.location.district ?: "Ankara"}",
                        color = Color(0xFF98A5C2),
                        style = MaterialTheme.typography.labelMedium
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = kurum.summary,
                color = Color(0xFFB4B4B4),
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodySmall
            )

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (kurum.location.lat != null && kurum.location.lng != null) {
                        "Konum: ${"%.4f".format(kurum.location.lat)}, ${"%.4f".format(kurum.location.lng)}"
                    } else {
                        kurum.location.address ?: "Ankara"
                    },
                    color = Color(0xFF98A5C2),
                    style = MaterialTheme.typography.labelSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )

                TextButton(onClick = onOpenMap) {
                    Text("Haritada Aç", color = Color(0xFFF2F4FF))
                }
            }
        }
    }
}
