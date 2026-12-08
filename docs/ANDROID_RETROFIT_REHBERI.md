# Android (Retrofit + Konum) ve Diğer Projeler Entegrasyon Rehberi (Sen — Geliştirici 1)

Bu rehber, Vercel'de yayınlanan JSON/API verilerinin (`location` koordinatları, adres, bölümler ve `infoboxRaw` dahil) **Android (Kotlin + Retrofit)** uygulamasına ve **diğer projelere** entegre edilmesi için tüm dosya kodlarını içerir.

---

## Senin İçin Android Adım Listesi (`main` Dalı)

1. Beyza'dan canlı Vercel URL'ini al (`https://<proje>.vercel.app/`).
2. `git pull --rebase origin main` çalıştır.
3. Aşağıdaki 7 dosyayı `android-sample/` içine yaz ve kendi Android Studio projene kopyala.
4. `AndroidManifest.xml` içine internet iznini ekle.
5. Android Studio'da çalıştırıp bir kurum kartındaki **Haritada Aç** butonuna basarak koordinatın doğrudan Google Maps'te açıldığını test et.
6. `git add android-sample/ && git commit -m "feat(android): retrofit ve konum harita modulu eklendi" && git pull --rebase origin main && git push origin main`

---

## 1. `AndroidManifest.xml` İzni

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

---

## 2. `android-sample/build.gradle.kts`

```kotlin
dependencies {
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-gson:2.11.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("io.coil-kt:coil-compose:2.7.0")
}
```

---

## 3. `android-sample/model/KurumModels.kt`

Tam veri + `KurumLocation` + `KurumSection` + `infoboxRaw` destekli modeller:

```kotlin
package com.antikor.kurum06.model

import com.google.gson.annotations.SerializedName

data class KurumResponse(
    @SerializedName("meta") val meta: KurumMeta,
    @SerializedName("kurumlar") val kurumlar: List<Kurum>
)

data class KurumMeta(
    @SerializedName("sourceUrl") val sourceUrl: String,
    @SerializedName("generatedAt") val generatedAt: String,
    @SerializedName("totalCount") val totalCount: Int,
    @SerializedName("filteredCount") val filteredCount: Int? = null
)

data class KurumSection(
    @SerializedName("title") val title: String,
    @SerializedName("content") val content: String
)

data class KurumLocation(
    @SerializedName("city") val city: String,
    @SerializedName("district") val district: String?,
    @SerializedName("address") val address: String?,
    @SerializedName("lat") val lat: Double?,
    @SerializedName("lng") val lng: Double?,
    @SerializedName("coordinateSource") val coordinateSource: String?,
    @SerializedName("googleMapsUrl") val googleMapsUrl: String,
    @SerializedName("openStreetMapUrl") val openStreetMapUrl: String?
)

data class Kurum(
    @SerializedName("id") val id: Int,
    @SerializedName("wikidataId") val wikidataId: String?,
    @SerializedName("slug") val slug: String,
    @SerializedName("name") val name: String,
    @SerializedName("shortName") val shortName: String?,
    @SerializedName("category") val category: String,
    @SerializedName("sourceCategory") val sourceCategory: String,
    @SerializedName("status") val status: String,
    @SerializedName("summary") val summary: String,
    @SerializedName("fullText") val fullText: String? = null,
    @SerializedName("sections") val sections: List<KurumSection>? = null,
    @SerializedName("logoUrl") val logoUrl: String?,
    @SerializedName("images") val images: List<String>? = null,
    @SerializedName("wikipediaUrl") val wikipediaUrl: String,
    @SerializedName("website") val website: String?,
    @SerializedName("founded") val founded: String?,
    @SerializedName("dissolved") val dissolved: String?,
    @SerializedName("leader") val leader: String?,
    @SerializedName("parentInstitution") val parentInstitution: String?,
    @SerializedName("budget") val budget: String?,
    @SerializedName("employees") val employees: String?,
    @SerializedName("motto") val motto: String?,
    @SerializedName("phone") val phone: String?,
    @SerializedName("email") val email: String?,
    @SerializedName("location") val location: KurumLocation,
    @SerializedName("wikipediaCategories") val wikipediaCategories: List<String>? = null,
    @SerializedName("infoboxRaw") val infoboxRaw: Map<String, String>? = null
)
```

---

## 4. `android-sample/network/KurumApiService.kt`

```kotlin
package com.antikor.kurum06.network

import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.model.KurumResponse
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface KurumApiService {

    // Hafif liste modu (compact=true ile hizli yukleme) veya tam liste
    @GET("api/kurumlar")
    suspend fun getKurumlar(
        @Query("q") query: String? = null,
        @Query("category") category: String? = null,
        @Query("district") district: String? = null,
        @Query("status") status: String? = null,
        @Query("hasCoordinates") hasCoordinates: Boolean? = null,
        @Query("compact") compact: Boolean = true
    ): KurumResponse

    // Tek kurumun tum detaylari + bolumler + infoboxRaw + koordinat
    @GET("api/kurumlar/{slug}")
    suspend fun getKurumDetail(
        @Path("slug") slug: String
    ): Kurum

    // Alternatif: statik CDN JSON dosyasi
    @GET("data/kurumlar.json")
    suspend fun getStaticKurumlar(): KurumResponse
}
```

---

## 5. `android-sample/network/RetrofitClient.kt`

```kotlin
package com.antikor.kurum06.network

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object RetrofitClient {

    // Beyza'nin Vercel deployundan aldiginiz URL ile guncelleyin:
    private const val BASE_URL = "https://antikor-kurum-06.vercel.app/"

    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BASIC
    }

    private val okHttpClient: OkHttpClient = OkHttpClient.Builder()
        .addInterceptor(loggingInterceptor)
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .build()

    val api: KurumApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(KurumApiService::class.java)
    }
}
```

---

## 6. `android-sample/repository/KurumRepository.kt`

```kotlin
package com.antikor.kurum06.repository

import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.network.KurumApiService
import com.antikor.kurum06.network.RetrofitClient

class KurumRepository(
    private val api: KurumApiService = RetrofitClient.api
) {
    suspend fun fetchKurumlar(
        query: String? = null,
        category: String? = null,
        district: String? = null
    ): Result<List<Kurum>> = runCatching {
        api.getKurumlar(
            query = query,
            category = category,
            district = district,
            compact = true
        ).kurumlar
    }

    suspend fun fetchKurumBySlug(slug: String): Result<Kurum> = runCatching {
        api.getKurumDetail(slug)
    }
}
```

---

## 7. `android-sample/viewmodel/KurumViewModel.kt`

```kotlin
package com.antikor.kurum06.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.repository.KurumRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class KurumUiState(
    val isLoading: Boolean = false,
    val kurumlar: List<Kurum> = emptyList(),
    val errorMessage: String? = null,
    val searchQuery: String = ""
)

class KurumViewModel(
    private val repository: KurumRepository = KurumRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow(KurumUiState(isLoading = true))
    val uiState: StateFlow<KurumUiState> = _uiState.asStateFlow()

    init {
        loadKurumlar()
    }

    fun onSearchQueryChange(newQuery: String) {
        _uiState.value = _uiState.value.copy(searchQuery = newQuery)
        loadKurumlar(query = newQuery.ifBlank { null })
    }

    fun loadKurumlar(
        query: String? = null,
        category: String? = null,
        district: String? = null
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            repository.fetchKurumlar(query = query, category = category, district = district)
                .onSuccess { list ->
                    _uiState.value = _uiState.value.copy(isLoading = false, kurumlar = list)
                }
                .onFailure { error ->
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = error.localizedMessage ?: "Veri çekilemedi."
                    )
                }
        }
    }
}
```

---

## 8. `android-sample/ui/KurumScreen.kt` (Konum & Harita Açma Dahil)

```kotlin
package com.antikor.kurum06.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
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
            placeholder = { Text("Kurum veya ilçe ara (Çankaya, TÜBİTAK)...", color = Color(0xFF98A5C2)) },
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
                                    Uri.parse("geo:${loc.lat},${loc.lng}?q=${loc.lat},${loc.lng}(${Uri.encode(kurum.name)})")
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
                    text = if (kurum.location.lat != null) {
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
```

---

## 9. Diğer Projelere Entegrasyon Örnekleri

### JavaScript / React / Next.js
```js
const res = await fetch("https://antikor-kurum-06.vercel.app/api/kurumlar?district=Çankaya");
const { kurumlar } = await res.json();
```

### Python (`requests`)
```python
import requests
kurumlar = requests.get("https://antikor-kurum-06.vercel.app/data/kurumlar.json", timeout=15).json()["kurumlar"]
```

### Flutter (`dio`)
```dart
final res = await dio.get("https://antikor-kurum-06.vercel.app/api/kurumlar?hasCoordinates=true");
```
