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
