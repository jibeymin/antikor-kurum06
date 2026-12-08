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
